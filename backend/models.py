from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey, Index, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = 'users'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    language = Column(String(10), default='en')
    is_admin = Column(Boolean, default=False)
    subscription_type = Column(String(50), default='free')
    stripe_customer_id = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    
    analyses = relationship('ProductAnalysis', back_populates='user', cascade='all, delete-orphan')
    favorites = relationship('Favorite', back_populates='user', cascade='all, delete-orphan')
    usage_tracking = relationship('UsageTracking', back_populates='user', cascade='all, delete-orphan')
    payments = relationship('PaymentTransaction', back_populates='user', cascade='all, delete-orphan')

class ProductAnalysis(Base):
    __tablename__ = 'product_analyses'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    product_name = Column(String(500), nullable=False)
    product_link = Column(Text, nullable=True)
    product_image = Column(Text, nullable=True)
    input_type = Column(String(50), nullable=False)
    
    overall_score = Column(Float, nullable=False)
    value_score = Column(Float, nullable=False)
    reliability_score = Column(Float, nullable=False)
    scam_risk_score = Column(Float, nullable=False)
    
    pros = Column(JSON, nullable=False)
    cons = Column(JSON, nullable=False)
    use_cases = Column(JSON, nullable=False)
    target_audience = Column(Text, nullable=False)
    avoid_audience = Column(Text, nullable=False)
    alternatives = Column(JSON, nullable=False)
    verdict = Column(Text, nullable=False)
    
    analysis_data = Column(JSON, nullable=True)
    language = Column(String(10), default='en')
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    
    user = relationship('User', back_populates='analyses')
    favorites = relationship('Favorite', back_populates='analysis', cascade='all, delete-orphan')

    __table_args__ = (
        Index('idx_user_created', 'user_id', 'created_at'),
    )

class Favorite(Base):
    __tablename__ = 'favorites'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    analysis_id = Column(String(36), ForeignKey('product_analyses.id', ondelete='CASCADE'), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    
    user = relationship('User', back_populates='favorites')
    analysis = relationship('ProductAnalysis', back_populates='favorites')
    
    __table_args__ = (
        Index('idx_user_analysis', 'user_id', 'analysis_id', unique=True),
    )

class UsageTracking(Base):
    __tablename__ = 'usage_tracking'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    date = Column(DateTime(timezone=True), nullable=False, index=True)
    analyses_count = Column(Integer, default=0)
    subscription_type = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    
    user = relationship('User', back_populates='usage_tracking')
    
    __table_args__ = (
        Index('idx_user_date', 'user_id', 'date', unique=True),
    )

class PaymentTransaction(Base):
    __tablename__ = 'payment_transactions'
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey('users.id', ondelete='CASCADE'), nullable=True, index=True)
    session_id = Column(String(255), unique=True, nullable=False, index=True)
    payment_id = Column(String(255), nullable=True)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), nullable=False)
    status = Column(String(50), nullable=False)
    payment_status = Column(String(50), nullable=False)
    transaction_metadata = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    
    user = relationship('User', back_populates='payments')