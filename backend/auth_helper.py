"""
Supabase Authentication Helper
Handles Supabase JWT token verification and user extraction
"""
import os
import jwt
from fastapi import HTTPException, Header
from typing import Optional
import logging

logger = logging.getLogger(__name__)

SUPABASE_JWT_SECRET = os.environ.get('SUPABASE_JWT_SECRET', '')
SUPABASE_URL = os.environ.get('SUPABASE_URL', '')

def is_supabase_configured() -> bool:
    """Check if Supabase is properly configured"""
    return (
        SUPABASE_JWT_SECRET and 
        SUPABASE_URL and 
        'placeholder' not in SUPABASE_JWT_SECRET and
        'placeholder' not in SUPABASE_URL
    )

def verify_supabase_token(token: str) -> dict:
    """
    Verify Supabase JWT token and extract user information
    
    Args:
        token: JWT token from Supabase Auth
        
    Returns:
        dict: Decoded token payload with user info
        
    Raises:
        HTTPException: If token is invalid or expired
    """
    if not is_supabase_configured():
        raise HTTPException(
            status_code=503,
            detail="Authentication service not configured. Please add Supabase credentials."
        )
    
    try:
        # Decode and verify the JWT token
        payload = jwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated",
            options={"verify_aud": True}
        )
        
        return payload
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError as e:
        logger.error(f"Invalid token: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid authentication token")
    except Exception as e:
        logger.error(f"Token verification error: {str(e)}")
        raise HTTPException(status_code=401, detail="Authentication failed")

def extract_user_id(token_payload: dict) -> str:
    """
    Extract user ID from verified token payload
    
    Args:
        token_payload: Decoded JWT payload
        
    Returns:
        str: User ID (UUID)
        
    Raises:
        HTTPException: If user ID not found in payload
    """
    user_id = token_payload.get('sub')
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token: missing user ID")
    return user_id

def get_user_from_token(authorization: Optional[str] = Header(None)) -> dict:
    """
    Dependency function to extract and verify user from Authorization header
    
    Args:
        authorization: Authorization header value
        
    Returns:
        dict: Token payload with user information
        
    Raises:
        HTTPException: If authentication fails
    """
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid authorization header"
        )
    
    token = authorization.replace('Bearer ', '')
    payload = verify_supabase_token(token)
    
    return payload
