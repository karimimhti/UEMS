# Campus Events

A university event management system built with FastAPI, React, TypeScript, and PostgreSQL.

## Technologies

- **Backend:** Python, FastAPI, SQLAlchemy
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Database:** PostgreSQL
- **Database Migrations:** Alembic
- **Testing:** Pytest

## Requirements

- Python 3.10+
- Node.js and npm
- PostgreSQL

## Features

- User authentication and role management
- Event creation and management
- Event registration and cancellation
- Capacity management and waiting lists
- Student and organizer dashboards
- Event search and filtering
- Admin user management

## User Roles

### Admin

- Create and manage all events.
- Edit event information and capacity.
- Cancel any event.
- Manage users and assign roles.
- Activate or deactivate user accounts.
- View registered users.
- Remove event registrations.

### Student

- Browse and search events.
- View event details and available capacity.
- Register for events and cancel registrations.
- Join waiting lists when events are full.
- View personal registrations and their status.

### Organizer

- Create and manage their own events.
- Edit information and capacity of their own events.
- Cancel their own events.
- View participants of their own events.
- Remove participants from their own events.

## Demo Accounts

The following test accounts can be used to explore the system:

| Role      | Email                   | Password        |
| --------- | ----------------------- | --------------- |
| Admin     | `karimi@example.com`    | `Admin123!`     |
| Student   | `student@example.com`   | `Student123!`   |
| Organizer | `organizer@example.com` | `Organizer123!` |

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/karimimhti/UEMS.git
cd UEMS
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend-fastapi
```

Create and activate a virtual environment:

```bash
python -m venv .venv
```

**Windows:**

```bash
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure environment variables using `.env.example` as a reference and save them in a `.env` file.

#### Database Setup

Initialize Alembic (only if it has not already been initialized):

```bash
alembic init alembic
```

Configure `alembic.ini` and `alembic/env.py` to use your database connection and SQLAlchemy models.

Generate the initial migration:

```bash
alembic revision --autogenerate -m "Initial migration"
```

Apply migrations:

```bash
alembic upgrade head
```

#### Create Admin Account

```bash
python -m scripts.create_admin
```

#### Run Backend

```bash
uvicorn app.main:app --reload
```

API documentation:

- http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend-react
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Testing

Backend tests are written using `pytest` and run against a separate PostgreSQL test database.

### 1. Create Test Database

Create a dedicated database in PostgreSQL:

```sql
CREATE DATABASE uems_db_test;
```

### 2. Configure Test Database

Add the following variable to your backend `.env` file:

```env
DATABASE_TEST_URL=postgresql+psycopg2://user:password@localhost:5433/uems_db_test
```

Make sure the test database is separate from the main application database.

### 3. Run Tests

Navigate to the `backend-fastapi` directory, activate the virtual environment, and run:

```bash
pytest -v
```

To run a specific test module:

```bash
pytest tests/test_auth.py -v
pytest tests/test_admin.py -v
pytest tests/test_events.py -v
pytest tests/test_registrations.py -v
```

The test suite covers authentication, user management, event management, registrations, capacity constraints, and waiting-list behavior.
