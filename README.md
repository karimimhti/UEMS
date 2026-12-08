# Campus Events

A university event management system built with FastAPI, React, TypeScript, and PostgreSQL.

## Technologies

- **Backend:** Python, FastAPI, SQLAlchemy
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Database:** PostgreSQL

## Requirements

- Python 3.10+
- Node.js and npm
- PostgreSQL

## Installation & Setup

### 1. Clone the Repository

```bash
git clone [<repository-url>](https://github.com/karimimhti/UEMS.git)
cd UEMS
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\activate
```

Linux / macOS:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure environment variables in `.env` using `.env.example`.

Initialize Alembic:

```bash
alembic init alembic
```

Configure `alembic.ini` and `alembic/env.py` to use your database connection and SQLAlchemy models.

Generate the initial migration:

```bash
alembic revision --autogenerate -m "Initial migration"
```

Run database migrations:

```bash
alembic upgrade head
```

Create an admin account:

```bash
python -m scripts.create_admin
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

API documentation:

- http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the environment variables if required.

Start the development server:

```bash
npm run dev
```

## Features

- User authentication and role management
- Event creation and management
- Event registration and cancellation
- Capacity management and waiting lists
- Student and organizer dashboards
- Event search and filtering
- Admin user management
