# app/main.py

from app.api import api_router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="University Event Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://uems-1-3nfd.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
