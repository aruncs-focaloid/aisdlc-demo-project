import os
from pathlib import Path
from typing import Generator
from sqlalchemy import create_engine
from sqlmodel import Session, SQLModel

# Database setup with environment variable support
DB_DIR = Path(os.getenv("DATABASE_DIR", "data"))
DB_DIR.mkdir(exist_ok=True, parents=True)
DATABASE_URL = f"sqlite:///{DB_DIR}/projects.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)


def create_db_and_tables() -> None:
    """Create database tables if they don't exist."""
    try:
        SQLModel.metadata.create_all(engine)
    except Exception as e:
        print(f"Error creating database tables: {e}")
        raise


def get_session() -> Generator[Session, None, None]:
    """Get a database session for dependency injection."""
    with Session(engine) as session:
        yield session
