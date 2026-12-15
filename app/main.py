
from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.employees import router as employee_router
from app.api.users import router as user_router
from app.api.leaves import router as leave_router
from app.api.documents import router as document_router
from contextlib import asynccontextmanager
from app.api.ai_assistant import router as ai_assistant_router
from app.api.hr_policies import router as hr_policy_router
from fastapi.middleware.cors import CORSMiddleware

from app.ai_tools.handlers.registration import register_all_handlers
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Register all implemented AI tool handlers once
    register_all_handlers()

    yield

app = FastAPI(
    title="AI-Powered HRMS Virtual Assistant",
    description=(
        "An AI-powered HRMS virtual assistant that provides "
        "personalized support and guidance to employees, "
        "helping them navigate HR processes and policies with ease."
    ),
    version="1.0.0",
    lifespan=lifespan,
)
import os

frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Register authentication router
app.include_router(auth_router)
# Register employee management router
app.include_router(
    employee_router,
    prefix="/api/v1",
)
# Register user management router
app.include_router(
    user_router,
    prefix="/api/v1",
)
# Register Leave Management router
app.include_router(
    leave_router,
    prefix="/api/v1",
)
# Register HR Document Management router
app.include_router(
    document_router,
    prefix="/api/v1",
)
# Register AI Assistant router
app.include_router(
    ai_assistant_router,
    prefix="/api/v1",
)
# Register HR Policy Management router
app.include_router(
    hr_policy_router,
    prefix="/api/v1",
)


@app.get("/")
def home():
    return {
        "project": "AI-Powered HRMS Virtual Assistant",
        "status": "Running",
        "message": "Welcome to the AI-Powered HRMS Virtual Assistant API.",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "HRMS-API",
    }
