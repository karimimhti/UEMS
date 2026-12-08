# app/api/v1/__init__.py

from app.api.v1 import admin, auth, events, registrations
from fastapi import APIRouter

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(admin.router)
api_router.include_router(events.router)
api_router.include_router(registrations.router)
