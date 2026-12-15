# AI-Powered HRMS Virtual Assistant

An AI-powered Human Resource Management System (HRMS) that streamlines employee services, automates HR workflows, and provides intelligent assistance through natural language interactions.

**Built with FastAPI, React, PostgreSQL, pgvector, and Google Gemini.**

---

## 1. Project Overview

The AI-Powered HRMS Virtual Assistant is a web-based HR management platform designed to simplify HR operations through centralized employee data, automated workflows, role-based access control, and AI-powered assistance.

The application supports employees, HR personnel, managers, and administrators with access to HR services according to their assigned roles and permissions.

Its integrated AI Virtual Assistant allows employees to ask HR-related questions, retrieve relevant policy information, and perform supported HR operations through natural language conversations.

The project also implements Retrieval-Augmented Generation (RAG) to provide context-aware responses based on the organization's HR policy knowledge base.

## 2. Project Objectives

- Centralize employee and HR information.
- Automate routine HR processes and approval workflows.
- Implement secure authentication and role-based authorization.
- Simplify employee leave applications and approvals.
- Manage employee document requests.
- Provide centralized HR policy management.
- Integrate an AI-powered virtual assistant.
- Enable semantic HR policy search using RAG.
- Improve employee access to HR services through conversational AI.

## 3. Technology Stack

| Component               | Technology           |
| ----------------------- | -------------------- |
| Backend                 | Python 3.13, FastAPI |
| Frontend                | React, Vite          |
| State Management        | Redux                |
| Database                | PostgreSQL 17        |
| Vector Search           | pgvector             |
| AI Integration          | Google Gemini        |
| Embedding Model         | gemini-embedding-001 |
| ORM                     | SQLAlchemy           |
| Authentication          | JWT                  |
| Password Security       | Argon2               |
| API Documentation       | Swagger UI / OpenAPI |
| Real-Time Communication | WebSockets           |
| Document Processing     | PyPDF, python-docx   |
| Testing                 | pytest               |
| Version Control         | Git and GitHub       |
| Backend Hosting         | Render               |
| Frontend Hosting        | Vercel               |

## 4. Implemented Features

### 4.1 Authentication and Authorization

- Secure user authentication.
- JWT access and refresh tokens.
- Argon2 password hashing.
- Database-backed user session management.
- Token validation and session revocation.
- Role-based access control.
- Permission-based authorization.
- Employee, HR, Manager, and Admin roles.

### 4.2 Employee Management

- Employee profile creation and management.
- Employee information retrieval.
- Department management.
- Employee status management.
- Department-based employee filtering.
- Employee and user account management.

### 4.3 Leave Management

- Leave request submission.
- Leave balance tracking.
- Leave approval and rejection workflows.
- Manager-based approval.
- HR-level leave management permissions.
- Leave notice requirements.
- Working-day calculations.
- Public holiday considerations.
- Leave balance deduction after approval.

### 4.4 HR Document Management

- Employee document requests.
- Document request tracking.
- HR document processing workflows.
- Approval and rejection operations.
- Support for different employment-related certificates.

### 4.5 HR Policy Management

- HR policy creation and management.
- Policy document uploads.
- Policy version management.
- Policy categorization.
- Policy document processing.
- Text extraction and chunking.
- Embedding generation.
- Semantic and keyword-based retrieval.

### 4.6 AI-Powered Virtual Assistant

The application includes an AI assistant powered by Google Gemini.

Key capabilities include:

- Natural language conversations.
- Employee-specific HR assistance.
- Conversation history management.
- Context-aware responses.
- HR policy question answering.
- Backend-integrated AI tools.
- Function calling for supported HR operations.
- Confirmation and rejection workflows for sensitive operations.
- Real-time communication using WebSockets.

### 4.7 RAG-Based HR Policy Knowledge Base

The system uses Retrieval-Augmented Generation to provide responses grounded in relevant HR policy information.

The implementation includes:

- HR policy document ingestion.
- Document text extraction.
- Text chunking with overlapping segments.
- Vector embeddings using Gemini Embedding.
- PostgreSQL vector storage through pgvector.
- Semantic similarity search.
- Full-text keyword search.
- Hybrid retrieval and result ranking.
- Context injection into Gemini prompts.

This approach helps the assistant provide policy-related responses using retrieved organizational information instead of relying exclusively on general AI knowledge.

## 5. System Architecture

The application follows a modular client-server architecture.

```text
                 React Frontend
                       |
                       |
                 FastAPI Backend
                       |
          +------------+------------+
          |            |            |
          v            v            v
       API Layer   Authentication  AI Assistant
          |            |            |
          v            v            v
       Services    Authorization   AI Tool Executor
          |                         |
          v                         v
     Repositories                RAG Services
          |                         |
          v                         v
      PostgreSQL <------------> pgvector
                                    |
                                    v
                              Google Gemini
```

### Backend Architecture

The backend separates application responsibilities into:

- API endpoints.
- Business logic and services.
- Database repositories.
- SQLAlchemy models.
- Pydantic schemas.
- Authentication and authorization.
- AI assistant services.
- AI tool definitions and handlers.
- HR policy retrieval services.

### Frontend Architecture

The frontend is developed using React, Vite, and Redux.

It provides the user interface for:

- Authentication.
- Employee dashboard.
- Employee management.
- Leave management.
- HR document management.
- HR policy management.
- AI assistant conversations.

## 6. Database Design

PostgreSQL 17 is used as the primary relational database.

The pgvector extension supports vector storage and similarity search for the HR policy knowledge base.

The database includes modules covering:

- Employees and departments.
- User accounts and sessions.
- Roles and permissions.
- Leave types, balances, and requests.
- HR document requests.
- Timesheet-related schema.
- AI conversations and messages.
- AI tool executions.
- HR policies and policy versions.
- HR policy document chunks and embeddings.

The project maintains SQL migration scripts for database schema management.

Refer to the `docs/` directory for migration documentation and database references.

## 7. Project Structure

The following is a high-level representation of the project structure. Individual implementation files are maintained in their respective modules.

```text
AI-Powered-HRMS/
│
├── app/
│   ├── ai/
│   ├── ai_tools/
│   │   └── handlers/
│   ├── api/
│   ├── core/
│   ├── db/
│   │   └── migrations/
│   ├── models/
│   ├── repositories/
│   ├── schemas/
│   ├── services/
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── services/
│   │   └── store/
│   ├── package.json
│   └── vite.config.js
│
├── Documents/
├── docs/
├── images/
├── tests/
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## 8. Installation and Local Setup

### Prerequisites

- Python 3.13
- Node.js and npm
- PostgreSQL 17
- pgvector extension
- Git
- Google Gemini API key

### 8.1 Clone the Repository

```bash
git clone https://github.com/ragina-data/AI-Powered-HRMS.git
cd AI-Powered-HRMS
```

### 8.2 Configure the Backend

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

### 8.3 Configure Environment Variables

Create a local `.env` file using `.env.example` as a reference.

Configure the required application settings, including:

| Variable               | Purpose                      |
| ---------------------- | ---------------------------- |
| DATABASE_URL           | PostgreSQL connection        |
| SECRET_KEY             | JWT signing secret           |
| GEMINI_API_KEY         | Google Gemini authentication |
| GEMINI_MODEL           | Gemini generation model      |
| GEMINI_EMBEDDING_MODEL | Embedding model              |
| APP_ENV                | Application environment      |
| DEBUG                  | Debug configuration          |

Use secure local development credentials.

**Never commit `.env` files, database passwords, API keys, or JWT secrets to GitHub.**

### 8.4 Configure PostgreSQL

Create the development database:

```sql
CREATE DATABASE hrms_db;
```

Enable pgvector:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Before applying SQL migrations, review:

`docs/DATABASE_MIGRATION_GUIDE.md`

Always verify the existing schema and migration status before applying migrations to an existing database.

### 8.5 Start the Backend

From the project root:

```bash
uvicorn app.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

### 8.6 Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server normally runs at:

```text
http://localhost:5173
```

Configure the frontend API base URL according to the environment variable used in the frontend API service.

## 9. API Documentation

FastAPI automatically generates interactive API documentation.

Once the backend is running:

| Resource     | URL                                                          |
| ------------ | ------------------------------------------------------------ |
| API Home     | [http://127.0.0.1:8000/](http://127.0.0.1:8000/)             |
| Health Check | [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health) |
| Swagger UI   | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)     |
| ReDoc        | [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)   |

## 10. Deployment

The project deployment architecture uses:

| Component           | Hosting Platform  |
| ------------------- | ----------------- |
| Backend API         | Render            |
| PostgreSQL Database | Render PostgreSQL |
| Frontend            | Vercel            |

### Backend Deployment

The FastAPI application is configured to run using Uvicorn:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Backend environment variables are configured through the Render dashboard.

### Frontend Deployment

The React application is configured for Vercel deployment using Vite.

The frontend communicates with the deployed backend through its public API URL.

The backend CORS configuration supports the deployed frontend URL through the `FRONTEND_URL` environment variable.

Deployment instructions and environment-specific configuration should be maintained without exposing application secrets.

**Deployment status:** In progress.

## 11. Testing and Quality Assurance

The project includes automated tests using pytest.

Testing covers implemented application components, including AI tool execution and backend functionality.

Run the test suite from the project root:

```bash
pytest
```

Check installed dependency consistency:

```bash
pip check
```

## 12. Future Enhancements

Potential future improvements include:

- Complete timesheet and attendance workflows.
- Additional HR analytics and reporting dashboards.
- Advanced employee self-service features.
- Enhanced AI response monitoring and evaluation.
- Additional HR workflow automation.
- Expanded integration testing.
- Production monitoring and performance optimization.

## 13. Project Documentation

Detailed project documentation is maintained in the repository.

Important resources include:

- Requirements Analysis and SRS.
- API Specification.
- Database Data Dictionary.
- System Architecture and Workflow.
- Database Migration Guide.
- HRMS Environment Verification.
- Project Progress Checklist.

Refer to the `Documents/` and `docs/` directories for the available documentation.

## 14. Author

**Ragina V**

Data Analyst | Software Developer | AI & Data Scientist

## 15. Repository

GitHub: [https://github.com/ragina-data/AI-Powered-HRMS](https://github.com/ragina-data/AI-Powered-HRMS)

---

*AI-Powered HRMS Virtual Assistant — integrating HR workflow automation, intelligent policy retrieval, and conversational AI into a centralized HR management platform.*
