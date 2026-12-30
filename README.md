# Student Database System (React + Flask + MySQL)

A full-stack Student Database System built with **MySQL**, **Flask**, and **React (Vite)**.

## Features

- **CRUD Operations**: Add, view, edit, and delete student records with inline & server-side validation.
- **Search, Filter, Sort & Pagination**: Filter by department, status, and year level; search by name, student ID, email, or department; click table headers to sort.
- **Summary Dashboard**: Live KPI cards for total students, active enrollments, graduates, and average GPA.
- **Safe MySQL Queries**: Parameterized PyMySQL queries, unique-constraint handling (409 on duplicate Student ID or email), and clean JSON errors.
- **Responsive Accessible UI**: Native `<dialog>` modals with backdrop dismiss, clear focus states, and toast notifications.

## Project Structure

```text
.
├── database/
│   └── schema.sql          # MySQL schema + 10 sample students
├── backend/
│   ├── app.py              # Flask REST API
│   ├── config.py           # Environment configuration
│   ├── db.py               # PyMySQL connection helper
│   ├── init_db.py          # Creates DB & seeds sample data
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Environment variable template
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js      # Proxies /api -> http://127.0.0.1:5000
    └── src/
        ├── api.js
        ├── App.jsx
        ├── constants.js
        ├── index.css
        ├── main.jsx
        └── components/
            ├── ConfirmDeleteModal.jsx
            ├── StatsCards.jsx
            ├── StudentDetailModal.jsx
            └── StudentModal.jsx
```

## Quick Start

### 1. Configure & Initialize MySQL

Create `backend/.env` from the template and set your MySQL password:

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your MySQL credentials
```

Create the virtual environment (if not already present), install packages, and initialize the database:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python init_db.py
```

*(Alternatively, run `mysql -u root -p < database/schema.sql` directly.)*

### 2. Start the Flask Backend

```bash
cd backend
source .venv/bin/activate
python app.py
```

The API runs on `http://127.0.0.1:5000`.

### 3. Start the React Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to Flask.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API & MySQL connectivity check |
| `GET` | `/api/stats` | Summary KPIs and department counts |
| `GET` | `/api/students` | List students (`q`, `department`, `status`, `year_level`, `sort`, `order`, `page`, `limit`) |
| `GET` | `/api/students/:id` | Get a single student record |
| `POST` | `/api/students` | Create a new student |
| `PUT` | `/api/students/:id` | Update an existing student |
| `DELETE` | `/api/students/:id` | Delete a student |
