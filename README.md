# CampusSpend – Student Expense Management System

## Introduction

CampusSpend is a web-based Student Expense Management System designed to help students manage their daily expenses, set budgets, track savings goals, and monitor their spending habits.

The application provides a simple and user-friendly interface where students can record transactions, manage monthly and category-wise budgets, monitor savings progress, and view their financial activities.

The project is developed using HTML, CSS, JavaScript, Node.js, Express.js, and PostgreSQL.

## How to Run the Application

### Prerequisites

Make sure the following are installed on your system:

- Node.js
- PostgreSQL
- Visual Studio Code
- Live Server extension in VS Code

### 1. Clone the Repository

git clone https://github.com/AgneshHessa/CampusSpendBackend.git

### 2. Open the Project

cd CampusSpendBackend

Open the project folder in Visual Studio Code.

### 3. Install Backend Dependencies

Open the terminal and run:

cd backend
npm install

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder and configure the required PostgreSQL database connection and session details.

Make sure your PostgreSQL database is created and the required tables are set up.

### 5. Start the Backend Server

Inside the backend folder, run:

npm start

If the start script is not configured, run:

node server.js

The backend server will run at:

`http://127.0.0.1:3000`

### 6. Run the Frontend

Open the frontend HTML files in VS Code and use the **Live Server** extension to launch the application.

The frontend communicates with the backend API at:

`http://127.0.0.1:3000/api`

---

**CampusSpend – Track Your Expenses. Manage Your Budget. Save Smarter.**