# app/main.py

from app.api import api_router
from fastapi import FastAPI

app = FastAPI(title="University Event Management API")

app.include_router(api_router, prefix="/api/v1")
