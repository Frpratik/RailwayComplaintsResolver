from sentence_transformers import SentenceTransformer
import numpy as np

class ComplaintEmbedder:
    """Handles text embedding using SentenceTransformer"""
    
    def __init__(self, model_name: str = "paraphrase-multilingual-MiniLM-L12-v2"):
        print(f"Loading model: {model_name}...")
        self.model = SentenceTransformer(model_name)
        print("Model loaded successfully!")
    
    def get_embedding(self, text: str) -> np.ndarray:
        """Get embedding vector for a given text"""
        embedding = self.model.encode(text, convert_to_numpy=True)
        return embedding
    
    def get_embeddings_batch(self, texts: list) -> np.ndarray:
        """Get embeddings for multiple texts"""
        embeddings = self.model.encode(texts, convert_to_numpy=True)
        return embeddings