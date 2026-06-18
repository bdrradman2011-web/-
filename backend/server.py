from fastapi import FastAPI, APIRouter, Depends, HTTPException, UploadFile, File, Request, Header
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.orm import selectinload
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import json
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from database import get_db, init_db, engine
from models import User, ProductAnalysis, Favorite, UsageTracking, PaymentTransaction

app = FastAPI()
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_EXPIRATION_HOURS = int(os.environ.get('JWT_EXPIRATION_HOURS', '168'))
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', 'sk_test_emergent')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ===== Pydantic Models =====

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    language: str = 'en'

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str]
    language: str
    is_admin: bool
    subscription_type: str
    created_at: datetime

class AnalysisRequest(BaseModel):
    product_name: Optional[str] = None
    product_link: Optional[str] = None
    product_image: Optional[str] = None
    input_type: str
    language: str = 'en'

class AnalysisResponse(BaseModel):
    id: str
    product_name: str
    product_link: Optional[str]
    product_image: Optional[str]
    overall_score: float
    value_score: float
    reliability_score: float
    scam_risk_score: float
    pros: List[str]
    cons: List[str]
    use_cases: List[str]
    target_audience: str
    avoid_audience: str
    alternatives: List[Dict[str, Any]]
    verdict: str
    created_at: datetime
    is_favorite: bool = False

class SubscriptionStatus(BaseModel):
    subscription_type: str
    analyses_today: int
    analyses_limit: Optional[int]
    can_analyze: bool

class CheckoutRequest(BaseModel):
    package_id: str
    origin_url: str

# ===== Helper Functions =====

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace('Bearer ', '')
    payload = verify_token(token)
    user_id = payload.get('sub')
    
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

async def check_usage_limit(user: User, db: AsyncSession):
    if user.subscription_type == 'premium':
        return True
    
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    
    result = await db.execute(
        select(UsageTracking).where(
            and_(UsageTracking.user_id == user.id, UsageTracking.date == today)
        )
    )
    usage = result.scalar_one_or_none()
    
    if not usage:
        usage = UsageTracking(
            user_id=user.id,
            date=today,
            analyses_count=0,
            subscription_type=user.subscription_type
        )
        db.add(usage)
        await db.commit()
    
    return usage.analyses_count < 5

async def increment_usage(user: User, db: AsyncSession):
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    
    result = await db.execute(
        select(UsageTracking).where(
            and_(UsageTracking.user_id == user.id, UsageTracking.date == today)
        )
    )
    usage = result.scalar_one_or_none()
    
    if usage:
        usage.analyses_count += 1
    else:
        usage = UsageTracking(
            user_id=user.id,
            date=today,
            analyses_count=1,
            subscription_type=user.subscription_type
        )
        db.add(usage)
    
    await db.commit()

async def analyze_product_with_ai(product_name: str, product_link: Optional[str], product_image: Optional[str], language: str):
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone
        
        system_prompt = """You are an expert product analyst and consumer advocate. Analyze products thoroughly and provide detailed, honest assessments to help consumers make informed decisions.

Provide your analysis in strict JSON format with the following structure:
{
  "overall_score": 7.5,
  "value_score": 8.0,
  "reliability_score": 7.0,
  "scam_risk_score": 15.0,
  "pros": ["list of advantages"],
  "cons": ["list of disadvantages"],
  "use_cases": ["list of best use cases"],
  "target_audience": "who should buy this product",
  "avoid_audience": "who should avoid this product",
  "alternatives": [
    {"name": "Alternative Product 1", "reason": "why it's an alternative"},
    {"name": "Alternative Product 2", "reason": "why it's an alternative"}
  ],
  "verdict": "final professional verdict"
}

Scoring guidelines:
- overall_score: 0-10 (overall product quality)
- value_score: 0-10 (value for money)
- reliability_score: 0-10 (brand reliability and build quality)
- scam_risk_score: 0-100 (0 = safe, 100 = definite scam)"""

        if language == 'ar':
            system_prompt += "\n\nIMPORTANT: Provide all text content in Arabic, but keep the JSON structure in English."
        
        user_prompt = f"Analyze this product:\nProduct Name: {product_name}\n"
        if product_link:
            user_prompt += f"Product Link: {product_link}\n"
        if product_image:
            user_prompt += f"Product Image URL: {product_image}\n"
        
        user_prompt += "\nProvide a detailed analysis in the exact JSON format specified."
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"analysis_{datetime.now().timestamp()}",
            system_message=system_prompt
        ).with_model("anthropic", "claude-sonnet-4-6")
        
        user_message = UserMessage(text=user_prompt)
        
        full_response = ""
        async for event in chat.stream_message(user_message):
            if isinstance(event, TextDelta):
                full_response += event.content
            elif isinstance(event, StreamDone):
                break
        
        json_start = full_response.find('{')
        json_end = full_response.rfind('}') + 1
        
        if json_start != -1 and json_end > json_start:
            json_str = full_response[json_start:json_end]
            analysis_data = json.loads(json_str)
            return analysis_data
        else:
            raise Exception("Failed to parse AI response")
        
    except Exception as e:
        logger.error(f"AI analysis error: {str(e)}")
        return {
            "overall_score": 5.0,
            "value_score": 5.0,
            "reliability_score": 5.0,
            "scam_risk_score": 50.0,
            "pros": ["Unable to analyze at this time"],
            "cons": ["Analysis unavailable"],
            "use_cases": ["Please try again later"],
            "target_audience": "Analysis pending",
            "avoid_audience": "Analysis pending",
            "alternatives": [],
            "verdict": "Unable to complete analysis. Please try again."
        }

# ===== Auth Endpoints =====

@api_router.post("/auth/register", response_model=dict)
async def register(data: UserRegister, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = pwd_context.hash(data.password)
    user = User(
        email=data.email,
        password_hash=hashed_password,
        full_name=data.full_name,
        language=data.language,
        subscription_type='free'
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    token = create_access_token({"sub": user.id})
    
    return {
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "language": user.language,
            "subscription_type": user.subscription_type,
            "is_admin": user.is_admin
        }
    }

@api_router.post("/auth/login", response_model=dict)
async def login(data: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    
    if not user or not pwd_context.verify(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user.id})
    
    return {
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "language": user.language,
            "subscription_type": user.subscription_type,
            "is_admin": user.is_admin
        }
    }

@api_router.get("/auth/profile", response_model=UserResponse)
async def get_profile(user: User = Depends(get_current_user)):
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        language=user.language,
        is_admin=user.is_admin,
        subscription_type=user.subscription_type,
        created_at=user.created_at
    )

# ===== Analysis Endpoints =====

@api_router.post("/analysis/create", response_model=AnalysisResponse)
async def create_analysis(
    data: AnalysisRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    can_analyze = await check_usage_limit(user, db)
    if not can_analyze:
        raise HTTPException(
            status_code=403,
            detail="Daily analysis limit reached. Upgrade to premium for unlimited analyses."
        )
    
    if not data.product_name and not data.product_link:
        raise HTTPException(status_code=400, detail="Product name or link is required")
    
    product_name = data.product_name or "Product from link"
    
    analysis_data = await analyze_product_with_ai(
        product_name,
        data.product_link,
        data.product_image,
        data.language
    )
    
    analysis = ProductAnalysis(
        user_id=user.id,
        product_name=product_name,
        product_link=data.product_link,
        product_image=data.product_image,
        input_type=data.input_type,
        overall_score=analysis_data['overall_score'],
        value_score=analysis_data['value_score'],
        reliability_score=analysis_data['reliability_score'],
        scam_risk_score=analysis_data['scam_risk_score'],
        pros=analysis_data['pros'],
        cons=analysis_data['cons'],
        use_cases=analysis_data['use_cases'],
        target_audience=analysis_data['target_audience'],
        avoid_audience=analysis_data['avoid_audience'],
        alternatives=analysis_data['alternatives'],
        verdict=analysis_data['verdict'],
        analysis_data=analysis_data,
        language=data.language
    )
    
    db.add(analysis)
    await increment_usage(user, db)
    await db.commit()
    await db.refresh(analysis)
    
    return AnalysisResponse(
        id=analysis.id,
        product_name=analysis.product_name,
        product_link=analysis.product_link,
        product_image=analysis.product_image,
        overall_score=analysis.overall_score,
        value_score=analysis.value_score,
        reliability_score=analysis.reliability_score,
        scam_risk_score=analysis.scam_risk_score,
        pros=analysis.pros,
        cons=analysis.cons,
        use_cases=analysis.use_cases,
        target_audience=analysis.target_audience,
        avoid_audience=analysis.avoid_audience,
        alternatives=analysis.alternatives,
        verdict=analysis.verdict,
        created_at=analysis.created_at,
        is_favorite=False
    )

@api_router.get("/analysis/history", response_model=List[AnalysisResponse])
async def get_history(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ProductAnalysis)
        .where(ProductAnalysis.user_id == user.id)
        .order_by(desc(ProductAnalysis.created_at))
        .limit(100)
    )
    analyses = result.scalars().all()
    
    fav_result = await db.execute(
        select(Favorite.analysis_id).where(Favorite.user_id == user.id)
    )
    favorite_ids = {fav_id for (fav_id,) in fav_result.fetchall()}
    
    return [
        AnalysisResponse(
            id=a.id,
            product_name=a.product_name,
            product_link=a.product_link,
            product_image=a.product_image,
            overall_score=a.overall_score,
            value_score=a.value_score,
            reliability_score=a.reliability_score,
            scam_risk_score=a.scam_risk_score,
            pros=a.pros,
            cons=a.cons,
            use_cases=a.use_cases,
            target_audience=a.target_audience,
            avoid_audience=a.avoid_audience,
            alternatives=a.alternatives,
            verdict=a.verdict,
            created_at=a.created_at,
            is_favorite=a.id in favorite_ids
        )
        for a in analyses
    ]

@api_router.get("/analysis/{analysis_id}", response_model=AnalysisResponse)
async def get_analysis(
    analysis_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ProductAnalysis).where(
            and_(ProductAnalysis.id == analysis_id, ProductAnalysis.user_id == user.id)
        )
    )
    analysis = result.scalar_one_or_none()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    fav_result = await db.execute(
        select(Favorite).where(
            and_(Favorite.user_id == user.id, Favorite.analysis_id == analysis_id)
        )
    )
    is_favorite = fav_result.scalar_one_or_none() is not None
    
    return AnalysisResponse(
        id=analysis.id,
        product_name=analysis.product_name,
        product_link=analysis.product_link,
        product_image=analysis.product_image,
        overall_score=analysis.overall_score,
        value_score=analysis.value_score,
        reliability_score=analysis.reliability_score,
        scam_risk_score=analysis.scam_risk_score,
        pros=analysis.pros,
        cons=analysis.cons,
        use_cases=analysis.use_cases,
        target_audience=analysis.target_audience,
        avoid_audience=analysis.avoid_audience,
        alternatives=analysis.alternatives,
        verdict=analysis.verdict,
        created_at=analysis.created_at,
        is_favorite=is_favorite
    )

# ===== Favorites Endpoints =====

@api_router.post("/favorites/add/{analysis_id}")
async def add_favorite(
    analysis_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Favorite).where(
            and_(Favorite.user_id == user.id, Favorite.analysis_id == analysis_id)
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already in favorites")
    
    favorite = Favorite(user_id=user.id, analysis_id=analysis_id)
    db.add(favorite)
    await db.commit()
    
    return {"message": "Added to favorites"}

@api_router.delete("/favorites/remove/{analysis_id}")
async def remove_favorite(
    analysis_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Favorite).where(
            and_(Favorite.user_id == user.id, Favorite.analysis_id == analysis_id)
        )
    )
    favorite = result.scalar_one_or_none()
    
    if not favorite:
        raise HTTPException(status_code=404, detail="Not in favorites")
    
    await db.delete(favorite)
    await db.commit()
    
    return {"message": "Removed from favorites"}

@api_router.get("/favorites/list", response_model=List[AnalysisResponse])
async def list_favorites(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ProductAnalysis)
        .join(Favorite, Favorite.analysis_id == ProductAnalysis.id)
        .where(Favorite.user_id == user.id)
        .order_by(desc(Favorite.created_at))
    )
    analyses = result.scalars().all()
    
    return [
        AnalysisResponse(
            id=a.id,
            product_name=a.product_name,
            product_link=a.product_link,
            product_image=a.product_image,
            overall_score=a.overall_score,
            value_score=a.value_score,
            reliability_score=a.reliability_score,
            scam_risk_score=a.scam_risk_score,
            pros=a.pros,
            cons=a.cons,
            use_cases=a.use_cases,
            target_audience=a.target_audience,
            avoid_audience=a.avoid_audience,
            alternatives=a.alternatives,
            verdict=a.verdict,
            created_at=a.created_at,
            is_favorite=True
        )
        for a in analyses
    ]

# ===== Subscription Endpoints =====

@api_router.get("/subscription/status", response_model=SubscriptionStatus)
async def subscription_status(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if user.subscription_type == 'premium':
        return SubscriptionStatus(
            subscription_type='premium',
            analyses_today=0,
            analyses_limit=None,
            can_analyze=True
        )
    
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    result = await db.execute(
        select(UsageTracking).where(
            and_(UsageTracking.user_id == user.id, UsageTracking.date == today)
        )
    )
    usage = result.scalar_one_or_none()
    
    analyses_today = usage.analyses_count if usage else 0
    
    return SubscriptionStatus(
        subscription_type='free',
        analyses_today=analyses_today,
        analyses_limit=5,
        can_analyze=analyses_today < 5
    )

@api_router.post("/subscription/checkout")
async def create_checkout(
    request: CheckoutRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
        
        PACKAGES = {
            "monthly": 9.99,
            "yearly": 99.99
        }
        
        if request.package_id not in PACKAGES:
            raise HTTPException(status_code=400, detail="Invalid package")
        
        amount = PACKAGES[request.package_id]
        
        success_url = f"{request.origin_url}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{request.origin_url}/subscription"
        
        webhook_url = f"{request.origin_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        
        checkout_request = CheckoutSessionRequest(
            amount=amount,
            currency="usd",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "user_id": user.id,
                "package_id": request.package_id,
                "email": user.email
            }
        )
        
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        payment = PaymentTransaction(
            user_id=user.id,
            session_id=session.session_id,
            amount=amount,
            currency="usd",
            status="pending",
            payment_status="pending",
            transaction_metadata={"package_id": request.package_id}
        )
        db.add(payment)
        await db.commit()
        
        return {"url": session.url, "session_id": session.session_id}
    
    except Exception as e:
        logger.error(f"Checkout error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/subscription/checkout-status/{session_id}")
async def checkout_status(
    session_id: str,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
        status = await stripe_checkout.get_checkout_status(session_id)
        
        result = await db.execute(
            select(PaymentTransaction).where(PaymentTransaction.session_id == session_id)
        )
        payment = result.scalar_one_or_none()
        
        if payment and status.payment_status == "paid" and payment.payment_status != "paid":
            payment.payment_status = "paid"
            payment.status = "complete"
            
            user.subscription_type = "premium"
            
            await db.commit()
        
        return status
    
    except Exception as e:
        logger.error(f"Status check error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        
        body = await request.body()
        signature = request.headers.get("Stripe-Signature")
        
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            result = await db.execute(
                select(PaymentTransaction).where(
                    PaymentTransaction.session_id == webhook_response.session_id
                )
            )
            payment = result.scalar_one_or_none()
            
            if payment and payment.payment_status != "paid":
                payment.payment_status = "paid"
                payment.status = "complete"
                
                user_result = await db.execute(select(User).where(User.id == payment.user_id))
                user = user_result.scalar_one_or_none()
                if user:
                    user.subscription_type = "premium"
                
                await db.commit()
        
        return {"status": "success"}
    
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        return {"status": "error", "message": str(e)}

# ===== Admin Endpoints =====

@api_router.get("/admin/users")
async def admin_get_users(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.execute(select(User).order_by(desc(User.created_at)).limit(100))
    users = result.scalars().all()
    
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "subscription_type": u.subscription_type,
            "is_admin": u.is_admin,
            "created_at": u.created_at
        }
        for u in users
    ]

@api_router.get("/admin/analytics")
async def admin_analytics(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_users = await db.execute(select(func.count(User.id)))
    total_analyses = await db.execute(select(func.count(ProductAnalysis.id)))
    premium_users = await db.execute(
        select(func.count(User.id)).where(User.subscription_type == 'premium')
    )
    
    return {
        "total_users": total_users.scalar(),
        "total_analyses": total_analyses.scalar(),
        "premium_users": premium_users.scalar(),
        "free_users": total_users.scalar() - premium_users.scalar()
    }

# ===== Root Endpoints =====

@api_router.get("/")
async def root():
    return {"message": "Smart Deal AI API", "status": "running"}

@api_router.get("/health")
async def health():
    db_status = "connected" if engine else "not_configured"
    return {
        "status": "healthy",
        "database": db_status,
        "ai": "ready" if EMERGENT_LLM_KEY else "not_configured"
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    logger.info("Starting Smart Deal AI API...")
    if engine:
        await init_db()
        logger.info("Database initialized")
    else:
        logger.warning("Database not configured - add Supabase URL to .env")
