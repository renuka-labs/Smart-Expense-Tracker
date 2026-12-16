from pymongo import MongoClient

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")

# Select database
db = client["smart_expense_tracker"]

# Select collection
expenses_collection = db["expenses"]

# Test database connection
def check_database_connection():
    try:
        client.admin.command("ping")
        return True
    except Exception as e:
        print("Database connection error:", e)
        return False