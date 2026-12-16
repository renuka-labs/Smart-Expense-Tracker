
# Smart Expense Tracker

## Project Description

Smart Expense Tracker is a web-based application designed to help users manage and monitor their daily expenses.

Users can add, view, update, and delete expenses. The application also provides expense analytics, monthly spending summaries, and downloadable expense reports.

## Features

- Add new expenses
- View all expenses
- Update existing expenses
- Delete expenses
- Calculate total expenses
- Calculate average expenses
- Category-wise expense analysis
- Monthly expense charts
- Monthly spending summary
- Filter expenses by month
- Download expense reports in CSV format
- Download expense reports in PDF format
- MongoDB database integration

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript
- Chart.js

### Backend
- Python
- FastAPI
- Uvicorn

### Database
- MongoDB
- MongoDB Compass

### Other Tools
- Visual Studio Code
- Git and GitHub (for version control, if configured)

## Project Structure

Smart-Expense-Tracker/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── README.md

## How to Run the Project

### Step 1: Open the project folder

Open Smart-Expense-Tracker in Visual Studio Code.

### Step 2: Activate virtual environment

Open the terminal:

cd backend

Activate the environment:

.\venv\Scripts\Activate.ps1

### Step 3: Install dependencies

pip install -r requirements.txt

### Step 4: Start the backend

uvicorn main:app --reload

### Step 5: Open the frontend

Open frontend/index.html using VS Code Live Server.

### Step 6: Access the application

http://127.0.0.1:5500/frontend/

### Backend API Documentation

http://127.0.0.1:8000/docs

## Database

Database Name: smart_expense_tracker

Collection Name: expenses

## Project Objective

The main objective of this project is to provide a simple and efficient platform for tracking personal expenses, understanding spending habits, and maintaining financial records.

## Future Enhancements

- User registration and login
- User authentication
- Budget management
- Expense notifications
- Advanced financial reports
- Mobile-friendly improvements

## Project Status

Core expense management, analytics, and report downloads have been implemented and tested.
