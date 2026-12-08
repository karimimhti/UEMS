# app/api/__init__.py

from app.api.v1 import api_router as v1_router
from fastapi import APIRouter

api_router = APIRouter()
api_router.include_router(v1_router)
