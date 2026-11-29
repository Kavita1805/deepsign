import sys
import os

# Ensure backend root is in sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import init_db
from app.api.routes import health, recognition, dataset, training, history

# Initialize SQLite tables
init_db()

app = FastAPI(
    title="DeepSign API",
    description="Deep Learning Based Sign Language Recognition and Communication System API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for local Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routes
app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(recognition.router, prefix="/api", tags=["Recognition"])
app.include_router(dataset.router, prefix="/api", tags=["Dataset"])
app.include_router(training.router, prefix="/api", tags=["Training"])
app.include_router(history.router, prefix="/api", tags=["History"])

@app.get("/")
def root():
    return {
        "message": "Welcome to DeepSign Sign Language Recognition System API",
        "documentation": "/docs",
        "health_check": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
