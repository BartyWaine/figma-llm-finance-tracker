# database.py
from sqlmodel import SQLModel, Session, create_engine, select

DATABASE_URL = "sqlite:///finance.db"
engine = create_engine(DATABASE_URL, echo=True)

def init_db():
    """
    Create all tables in the database and seed default categories.
    """
    from models import Transaction, Category  # import models here
    SQLModel.metadata.create_all(engine)
    
    # Seed default categories
    with Session(engine) as session:
        existing_categories = session.exec(select(Category)).all()
        if not existing_categories:
            default_categories = [
                Category(name="Food & Dining"),
                Category(name="Transportation"),
                Category(name="Shopping"),
                Category(name="Entertainment"),
                Category(name="Bills & Utilities"),
                Category(name="Healthcare"),
                Category(name="Salary"),
                Category(name="Freelance"),
                Category(name="Investment"),
                Category(name="Other")
            ]
            for category in default_categories:
                session.add(category)
            session.commit()

def get_session():
    """
    FastAPI dependency for routes.
    Usage: session: Session = Depends(get_session)
    """
    with Session(engine) as session:
        yield session

