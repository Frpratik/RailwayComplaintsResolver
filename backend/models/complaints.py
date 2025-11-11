from datetime import datetime
from typing import List, Dict, Optional
import numpy as np

class ComplaintDB:
    """In-memory database for complaints (MongoDB-ready structure)"""
    
    def __init__(self):
        self.complaints = []
        self.next_id = 1
    
    def add_complaint(self, text: str, user_name: str, category: str, embedding: np.ndarray) -> int:
        """Add a new complaint"""
        complaint = {
            'id': self.next_id,
            'text': text,
            'user_name': user_name,
            'category': category,
            'embedding': embedding,
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            'status': 'Pending'
        }
        self.complaints.append(complaint)
        self.next_id += 1
        return complaint['id']
    
    def get_complaint(self, complaint_id: int) -> Optional[Dict]:
        """Get a specific complaint by ID"""
        for complaint in self.complaints:
            if complaint['id'] == complaint_id:
                return complaint
        return None
    
    def get_all_complaints(self) -> List[Dict]:
        """Get all complaints"""
        return self.complaints
    
    def update_status(self, complaint_id: int, status: str) -> bool:
        """Update complaint status"""
        for complaint in self.complaints:
            if complaint['id'] == complaint_id:
                complaint['status'] = status
                return True
        return False
    
    def delete_complaint(self, complaint_id: int) -> bool:
        """Delete a complaint"""
        for i, complaint in enumerate(self.complaints):
            if complaint['id'] == complaint_id:
                del self.complaints[i]
                return True
        return False