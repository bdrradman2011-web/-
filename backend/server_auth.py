"""
Authentication endpoints for Supabase Auth integration
"""
from fastapi import Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timezone

from database import get_db
from models import User
from auth_helper import get_user_from_token, extract_user_id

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

async def get_current_user_from_db(
    token_payload: dict = Depends(get_user_from_token),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Get current user from database using Supabase token
    Creates user profile if it doesn't exist
    """
    user_id = extract_user_id(token_payload)
    
    # Try to get user from database
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        # Create user profile if it doesn't exist
        user = User(
            id=user_id,
            email=token_payload.get('email'),
            password_hash='',  # Not needed with Supabase Auth
            language='en',
            subscription_type='free'
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    
    return user

async def create_user_profile(
    data: UserProfileCreate,
    token_payload: dict = Depends(get_user_from_token),
    db: AsyncSession = Depends(get_db)
) -> UserResponse:
    """Create or update user profile after Supabase signup"""
    user_id = extract_user_id(token_payload)
    
    # Check if user already exists
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if user:
        # Update existing user
        user.email = data.email
        user.language = data.language
        if data.full_name:
            user.full_name = data.full_name
    else:
        # Create new user
        user = User(
            id=data.id,
            email=data.email,
            full_name=data.full_name,
            language=data.language,
            password_hash='',  # Not needed with Supabase Auth
            subscription_type='free',
            is_admin=False
        )
        db.add(user)
    
    await db.commit()
    await db.refresh(user)
    
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        language=user.language,
        is_admin=user.is_admin,
        subscription_type=user.subscription_type,
        created_at=user.created_at
    )

async def get_user_profile(
    user: User = Depends(get_current_user_from_db)
) -> UserResponse:
    """Get current user profile"""
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        language=user.language,
        is_admin=user.is_admin,
        subscription_type=user.subscription_type,
        created_at=user.created_at
    )
