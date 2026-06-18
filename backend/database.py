from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from dotenv import load_dotenv
from pathlib import Path
import os

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

DATABASE_URL = os.environ.get('DATABASE_URL', '')

if not DATABASE_URL or 'placeholder' in DATABASE_URL:
    print("⚠️  WARNING: Using placeholder Supabase URL. Please update DATABASE_URL in .env with your actual Supabase connection string.")
    ASYNC_DATABASE_URL = None
    engine = None
    AsyncSessionLocal = None
else:
    ASYNC_DATABASE_URL = DATABASE_URL.replace('postgresql://', 'postgresql+asyncpg://')
    
    engine = create_async_engine(
        ASYNC_DATABASE_URL,
        pool_size=10,
        max_overflow=5,
        pool_timeout=30,
        pool_recycle=1800,
        pool_pre_ping=False,
        echo=False,
        connect_args={
            "statement_cache_size": 0,
            "command_timeout": 30,
        }
    )
    
    AsyncSessionLocal = async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autocommit=False,
        autoflush=False
    )

Base = declarative_base()

async def get_db():
    if AsyncSessionLocal is None:
        raise Exception("Database not configured. Please add your Supabase connection string to .env")
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

async def init_db():
    if engine is None:
        print("⚠️  Skipping database initialization - no connection string provided")
        return
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)