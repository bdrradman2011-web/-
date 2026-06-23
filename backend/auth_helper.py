"""
Supabase Authentication Helper - Client-Side Only
Verifies tokens by calling Supabase API (no JWT secret needed)
"""
import os
import httpx
from fastapi import HTTPException, Header
from typing import Optional
import logging

logger = logging.getLogger(__name__)

SUPABASE_URL = os.environ.get('SUPABASE_URL', '')
SUPABASE_ANON_KEY = os.environ.get('SUPABASE_ANON_KEY', '')

def is_supabase_configured() -> bool:
    """Check if Supabase is properly configured"""
    return (
        SUPABASE_URL and 
        SUPABASE_ANON_KEY and 
        'placeholder' not in SUPABASE_URL and
        'placeholder' not in SUPABASE_ANON_KEY
    )

async def verify_supabase_token(token: str) -> dict:
    """
    Verify Supabase JWT token by calling Supabase API
    No JWT secret required - uses Supabase's own verification
    
    Args:
        token: JWT token from Supabase Auth
        
    Returns:
        dict: User information from Supabase
        
    Raises:
        HTTPException: If token is invalid or expired
    """
    if not is_supabase_configured():
        raise HTTPException(
            status_code=503,
            detail="Authentication service not configured. Please add Supabase credentials."
        )
    
    try:
        # Call Supabase API to verify token and get user
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{SUPABASE_URL}/auth/v1/user",
                headers={
                    "Authorization": f"Bearer {token}",
                    "apikey": SUPABASE_ANON_KEY
                },
                timeout=10.0
            )
            
            if response.status_code == 401:
                raise HTTPException(status_code=401, detail="Invalid or expired token")
            elif response.status_code == 403:
                raise HTTPException(status_code=403, detail="Token verification failed")
            elif response.status_code != 200:
                raise HTTPException(status_code=401, detail="Authentication failed")
            
            user_data = response.json()
            return user_data
        
    except httpx.TimeoutException:
        logger.error("Supabase API timeout")
        raise HTTPException(status_code=503, detail="Authentication service timeout")
    except httpx.HTTPError as e:
        logger.error(f"Supabase API error: {str(e)}")
        raise HTTPException(status_code=503, detail="Authentication service error")
    except Exception as e:
        logger.error(f"Token verification error: {str(e)}")
        raise HTTPException(status_code=401, detail="Authentication failed")

def extract_user_id(user_data: dict) -> str:
    """
    Extract user ID from Supabase user data
    
    Args:
        user_data: User data from Supabase API
        
    Returns:
        str: User ID (UUID)
        
    Raises:
        HTTPException: If user ID not found
    """
    user_id = user_data.get('id')
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid user data")
    return user_id

async def get_user_from_token(authorization: Optional[str] = Header(None)) -> dict:
    """
    Dependency function to extract and verify user from Authorization header
    
    Args:
        authorization: Authorization header value
        
    Returns:
        dict: Supabase user data
        
    Raises:
        HTTPException: If authentication fails
    """
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid authorization header"
        )
    
    token = authorization.replace('Bearer ', '')
    user_data = await verify_supabase_token(token)
    
    return user_data
