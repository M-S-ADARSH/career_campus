from fastapi import FastAPI
from app.api.endpoints import router as api_router
from app.api.auth import router as auth_router
from app.core.config import settings

from app.db.session import engine, Base
from app.db import models

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="AI Career Assistant", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables
Base.metadata.create_all(bind=engine)


app.include_router(api_router, prefix="/api")
app.include_router(auth_router, prefix="/api/auth")

@app.get("/")
def read_root():
    return {"message": "AI Career Assistant API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
