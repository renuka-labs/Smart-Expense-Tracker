from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from pydantic import BaseModel
from datetime import date
from bson import ObjectId
from bson.errors import InvalidId
from database import check_database_connection, expenses_collection

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Expense Model
class Expense(BaseModel):
    title: str
    amount: float
    category: str
    expense_date: date
    description: str = ""


# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to Smart Expense Tracker!"
    }


# MongoDB Connection Test API
@app.get("/db-test")
def database_test():
    if check_database_connection():
        return {
            "message": "MongoDB connected successfully!",
            "status": "Connected"
        }

    return {
        "message": "MongoDB connection failed!",
        "status": "Disconnected"
    }


# Add Expense API
@app.post("/add-expense")
def add_expense(expense: Expense):

    expense_data = expense.model_dump(mode="json")

    result = expenses_collection.insert_one(expense_data)

    return {
        "message": "Expense added successfully!",
        "expense_id": str(result.inserted_id)
    }


# Get All Expenses API
@app.get("/expenses")
def get_expenses():

    expenses = list(expenses_collection.find())

    for expense in expenses:
        expense["_id"] = str(expense["_id"])

    return {
        "message": "Expenses fetched successfully!",
        "total_expenses": len(expenses),
        "expenses": expenses
    }


# Delete Expense API
@app.delete("/delete-expense/{expense_id}")
def delete_expense(expense_id: str):

    try:
        object_id = ObjectId(expense_id)
    except InvalidId:
        return {
            "message": "Invalid expense ID!"
        }

    result = expenses_collection.delete_one({
        "_id": object_id
    })

    if result.deleted_count == 1:
        return {
            "message": "Expense deleted successfully!"
        }

    return {
        "message": "Expense not found!"
    }


# Update Expense API
@app.put("/update-expense/{expense_id}")
def update_expense(expense_id: str, expense: Expense):

    try:
        object_id = ObjectId(expense_id)
    except InvalidId:
        return {
            "message": "Invalid expense ID!"
        }

    updated_data = expense.model_dump(mode="json")

    result = expenses_collection.update_one(
        {"_id": object_id},
        {"$set": updated_data}
    )

    if result.matched_count == 1:
        return {
            "message": "Expense updated successfully!"
        }

    return {
        "message": "Expense not found!"
    }
