from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import complaints
import uvicorn

app = FastAPI(title="Railway Complaint Suggester API")

# CORS middleware - Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(complaints.router, prefix="/api", tags=["complaints"])

# Health check endpoint
@app.get("/")
async def root():
    return {
        "message": "Railway Complaint Suggester API",
        "status": "running",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)