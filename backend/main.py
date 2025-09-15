from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select, func
from typing import Optional
from datetime import datetime
from database import init_db, get_session
from models import (
    Transaction, TransactionCreate,
    Category, CategoryCreate
)
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Finance Tracker API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------
# STARTUP
# ------------------------
@app.on_event("startup")
def on_startup():
    init_db()

# ------------------------
# CATEGORY ROUTES
# ------------------------
@app.get("/categories")
def read_categories(session: Session = Depends(get_session)):
    categories = session.exec(select(Category)).all()
    # Force seed if empty
    if not categories:
        default_categories = [
            Category(name="Food & Dining"),
            Category(name="Transportation"),
            Category(name="Shopping"),
            Category(name="Entertainment"),
            Category(name="Bills & Utilities"),
            Category(name="Healthcare"),
            Category(name="Salary"),
            Category(name="Other")
        ]
        for category in default_categories:
            session.add(category)
        session.commit()
        categories = session.exec(select(Category)).all()
    return categories

@app.post("/categories")
def create_category(category: CategoryCreate, session: Session = Depends(get_session)):
    db_category = Category(**category.model_dump())
    session.add(db_category)
    session.commit()
    session.refresh(db_category)
    return db_category

# ------------------------
# TRANSACTION ROUTES
# ------------------------
@app.get("/transactions")
def read_transactions(session: Session = Depends(get_session)):
    return session.exec(select(Transaction)).all()

@app.post("/transactions")
def create_transaction(transaction: TransactionCreate, session: Session = Depends(get_session)):
    transaction_data = transaction.model_dump()
    if not transaction_data.get('timestamp'):
        transaction_data['timestamp'] = datetime.utcnow()
    db_transaction = Transaction(**transaction_data)
    session.add(db_transaction)
    session.commit()
    session.refresh(db_transaction)
    return db_transaction

@app.delete("/transactions/{transaction_id}")
def delete_transaction(transaction_id: int, session: Session = Depends(get_session)):
    db_transaction = session.get(Transaction, transaction_id)
    if not db_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    session.delete(db_transaction)
    session.commit()
    return {"ok": True, "message": "Transaction deleted"}

# ------------------------
# AI INSIGHT ROUTE
# ------------------------
@app.get("/insight")
def get_insight(session: Session = Depends(get_session)):
    transactions = session.exec(select(Transaction)).all()
    
    if not transactions:
        return {"insight": "No transactions found. Start by adding some income or expenses to get personalized insights!"}
    
    total_income = sum(t.amount for t in transactions if t.type == "income")
    total_expense = sum(t.amount for t in transactions if t.type == "expense")
    balance = total_income - total_expense
    
    if balance > 0:
        return {"insight": f"Great job! You have a positive balance of ${balance:.2f}. Consider saving or investing the surplus."}
    else:
        return {"insight": f"Your expenses exceed income by ${abs(balance):.2f}. Review your spending to improve your financial health."}