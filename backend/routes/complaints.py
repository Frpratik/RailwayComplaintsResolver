from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from models.complaints import ComplaintDB
from utils.embedder import ComplaintEmbedder
import numpy as np

router = APIRouter()
db = ComplaintDB()
embedder = ComplaintEmbedder()

class SearchRequest(BaseModel):
    text: str

class ComplaintRequest(BaseModel):
    text: str
    user_name: Optional[str] = "Anonymous"
    category: Optional[str] = "General"

class SimilarComplaint(BaseModel):
    id: int
    text: str
    similarity: float
    user_name: str
    category: str
    timestamp: str

class ComplaintResponse(BaseModel):
    id: int
    text: str
    user_name: str
    category: str
    timestamp: str
    status: str

def cosine_similarity(vec1, vec2):
    """Calculate cosine similarity between two vectors"""
    dot_product = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    return dot_product / (norm1 * norm2)

@router.post("/search_similar", response_model=List[SimilarComplaint])
async def search_similar(request: SearchRequest):
    """Search for similar complaints"""
    try:
        if not request.text.strip():
            return []
        
        # Get embedding for search text
        search_embedding = embedder.get_embedding(request.text)
        
        # Get all complaints
        all_complaints = db.get_all_complaints()
        
        if not all_complaints:
            return []
        
        # Calculate similarities
        similarities = []
        for complaint in all_complaints:
            similarity = cosine_similarity(search_embedding, complaint['embedding'])
            if similarity > 0.5:  # Threshold for similarity
                similarities.append({
                    'id': complaint['id'],
                    'text': complaint['text'],
                    'similarity': float(similarity),
                    'user_name': complaint['user_name'],
                    'category': complaint['category'],
                    'timestamp': complaint['timestamp']
                })
        
        # Sort by similarity and return top 3
        similarities.sort(key=lambda x: x['similarity'], reverse=True)
        return similarities[:3]
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/add_complaint", response_model=ComplaintResponse)
async def add_complaint(request: ComplaintRequest):
    """Add a new complaint"""
    try:
        if not request.text.strip():
            raise HTTPException(status_code=400, detail="Complaint text cannot be empty")
        
        # Get embedding
        embedding = embedder.get_embedding(request.text)
        
        # Add to database
        complaint_id = db.add_complaint(
            text=request.text,
            user_name=request.user_name,
            category=request.category,
            embedding=embedding
        )
        
        complaint = db.get_complaint(complaint_id)
        
        return ComplaintResponse(
            id=complaint['id'],
            text=complaint['text'],
            user_name=complaint['user_name'],
            category=complaint['category'],
            timestamp=complaint['timestamp'],
            status=complaint['status']
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/complaints", response_model=List[ComplaintResponse])
async def get_all_complaints():
    """Get all complaints for admin dashboard"""
    try:
        complaints = db.get_all_complaints()
        return [
            ComplaintResponse(
                id=c['id'],
                text=c['text'],
                user_name=c['user_name'],
                category=c['category'],
                timestamp=c['timestamp'],
                status=c['status']
            )
            for c in complaints
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats")
async def get_stats():
    """Get statistics for admin dashboard"""
    try:
        complaints = db.get_all_complaints()
        total = len(complaints)
        
        # Count by status
        pending = sum(1 for c in complaints if c['status'] == 'Pending')
        resolved = sum(1 for c in complaints if c['status'] == 'Resolved')
        
        # Count by category
        categories = {}
        for c in complaints:
            cat = c['category']
            categories[cat] = categories.get(cat, 0) + 1
        
        return {
            'total': total,
            'pending': pending,
            'resolved': resolved,
            'categories': categories
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))