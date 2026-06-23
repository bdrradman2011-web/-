"""
Authentication endpoints for Supabase Auth - Client-Side Only
Uses in-memory storage, no database required
"""
from fastapi import Depends, HTTPException
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict
from datetime import datetime, timezone
from auth_helper import get_user_from_token, extract_user_id

# In-memory user store (for demo - replace with Redis/database in production)
user_profiles: Dict[str, dict] = {}

class UserProfileCreate(BaseModel):
    id: str
    email: EmailStr
    language: str = 'en'
    full_name: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str]
    language: str
    is_admin: bool
    subscription_type: str
    created_at: datetime

async def get_current_user_from_store(
    user_data: dict = Depends(get_user_from_token)
) -> dict:
    """
    Get current user from Supabase data
    Creates profile in memory if needed
    """
    user_id = extract_user_id(user_data)
    
    # Get or create user profile
    if user_id not in user_profiles:
        user_profiles[user_id] = {
            'id': user_id,
            'email': user_data.get('email', ''),
            'full_name': user_data.get('user_metadata', {}).get('full_name'),
            'language': user_data.get('user_metadata', {}).get('language', 'en'),
            'is_admin': False,
            'subscription_type': 'free',
            'created_at': datetime.now(timezone.utc),
            'analyses_count': 0,
            'analyses_today': 0
        }
    
    return user_profiles[user_id]

async def create_user_profile(
    data: UserProfileCreate,
    user_data: dict = Depends(get_user_from_token)
) -> UserResponse:
    """Create or update user profile"""
    user_id = extract_user_id(user_data)
    
    profile = {
        'id': user_id,
        'email': data.email,
        'full_name': data.full_name,
        'language': data.language,
        'is_admin': False,
        'subscription_type': 'free',
        'created_at': datetime.now(timezone.utc),
        'analyses_count': 0,
        'analyses_today': 0
    }
    
    user_profiles[user_id] = profile
    
    return UserResponse(
        id=profile['id'],
        email=profile['email'],
        full_name=profile['full_name'],
        language=profile['language'],
        is_admin=profile['is_admin'],
        subscription_type=profile['subscription_type'],
        created_at=profile['created_at']
    )

async def get_user_profile(
    profile: dict = Depends(get_current_user_from_store)
) -> UserResponse:
    """Get current user profile"""
    return UserResponse(
        id=profile['id'],
        email=profile['email'],
        full_name=profile['full_name'],
        language=profile['language'],
        is_admin=profile['is_admin'],
        subscription_type=profile['subscription_type'],
        created_at=profile['created_at']
    )
