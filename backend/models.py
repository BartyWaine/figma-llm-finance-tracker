from sqlmodel import SQLModel, Field, Relationship
from typing import Optional
from datetime import datetime

# ------------------------
# CATEGORY MODELS
# ------------------------
class Category(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str


class CategoryCreate(SQLModel):
    name: str


class CategoryRead(SQLModel):
    id: int
    name: str


# ------------------------
# TRANSACTION MODELS
# ------------------------
class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    type: str   # "income" or "expense"
    amount: float
    description: Optional[str] = None
    category_id: Optional[int] = Field(default=None, foreign_key="category.id")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class TransactionCreate(SQLModel):
    type: str
    amount: float
    description: Optional[str] = None
    category_id: Optional[int] = None
    timestamp: Optional[datetime] = None


class TransactionRead(SQLModel):
    id: int
    type: str
    amount: float
    description: Optional[str] = None
    category_id: Optional[int] = None
    timestamp: datetime


# ------------------------
# SUMMARY SCHEMAS
# ------------------------
class Summary(SQLModel):
    total_income: float
    total_expense: float
    balance: float
    transaction_count: int


class CategorySummary(SQLModel):
    income: float
    expense: float


class SummaryWithCategories(Summary):
    categories: dict[str, CategorySummary]


class MonthlySummary(SQLModel):
    month: str
    income: float
    expense: float

