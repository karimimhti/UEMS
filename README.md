# Campus Events

A university event management system built with FastAPI, React, TypeScript, and PostgreSQL.

## Technologies

- **Backend:** Python, FastAPI, SQLAlchemy
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Database:** PostgreSQL
- **Database Migrations:** Alembic
- **Testing:** Pytest

## Architecture

The project follows a **layered MVC architecture**. The **Model** is represented by the SQLAlchemy entities and the Service Layer that encapsulates business rules, the **Controller** is implemented by the FastAPI routers that handle HTTP requests, and the **View** is the React frontend that consumes the REST API. Data access is further isolated through the Repository Pattern, keeping the layers loosely coupled and easy to test.

### Backend Architecture

The backend consists of the following layers:

- **API Layer:** Defines RESTful endpoints and handles HTTP requests and responses using FastAPI.
- **Service Layer:** Implements business logic and application rules, including event management, registration, capacity management, and waiting-list operations.
- **Repository Layer:** Handles database operations and separates data access logic from business logic.
- **Model Layer:** Defines database entities and relationships using SQLAlchemy.
- **Schema Layer:** Handles request validation and response serialization using Pydantic.

### Frontend Architecture

The frontend follows a **Component-Based Architecture** using React and TypeScript.

- **Pages:** Represent application pages and dashboards.
- **Components:** Provide reusable UI elements.
- **API Layer:** Centralizes communication with the backend REST API.
- **State Management:** Uses React state and hooks to manage UI state.

### Architecture Diagram

The following diagram illustrates the overall architecture and communication between the frontend, backend layers, and database.

```mermaid
flowchart TB
    subgraph Frontend["Frontend - React + TypeScript"]
        UI["Pages & Components"]
        API["API Client"]
        UI --> API
    end

    subgraph Backend["Backend - FastAPI"]
        ROUTER["API Layer<br/>Routes & Endpoints"]
        SCHEMA["Schema Layer<br/>Pydantic"]
        SERVICE["Service Layer<br/>Business Logic"]
        REPO["Repository Layer<br/>Data Access"]
        MODEL["Model Layer<br/>SQLAlchemy"]

        ROUTER --> SERVICE
        ROUTER -.-> SCHEMA
        SERVICE --> REPO
        REPO --> MODEL
    end

    DB[("PostgreSQL")]
    MIGRATION["Alembic<br/>Database Migrations"]

    API -->|"HTTP / REST"| ROUTER
    MODEL --> DB
    MIGRATION -.-> DB

    classDef frontend fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef backend fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef database fill:#fef3c7,stroke:#d97706,color:#78350f

    class UI,API frontend
    class ROUTER,SCHEMA,SERVICE,REPO,MODEL backend
    class DB,MIGRATION database
```

## Development with AI Assistance   ← اینجا

This project was built with the support of AI assistants (ChatGPT and DeepSeek), used as **collaborative tools rather than autonomous coding agents**. Every AI-generated suggestion was reviewed, adapted, and validated through manual testing and automated tests before being integrated into the codebase.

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

A live demo of the project is available online:

- **Live Demo:** https://uems-1-3nfd.onrender.com
- **API Documentation:** https://uems-hcvd.onrender.com/docs

You can use the following accounts to try the demo:

| Role      | Email                 | Password        |
| --------- | --------------------- | --------------- |
| Admin     | `admin@gmail.com`     | `Admin123!`     |
| Student 1 | `student@gmail.com`   | `Student123!`   |
| Student 2 | `student2@gmail.com`  | `Student123!`   |
| Organizer | `organizer@gmail.com` | `Organizer123!` |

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

Alembic is already configured in the project. You do not need to initialize it again.

Generate a migration if you have made changes to the database models:

```bash
alembic revision --autogenerate -m "Initial migration"
```

Apply database migrations:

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
