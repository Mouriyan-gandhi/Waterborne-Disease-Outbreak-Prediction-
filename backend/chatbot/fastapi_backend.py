from fastapi import FastAPI, HTTPException, Query, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import uvicorn
import logging
import tempfile
import os
from pathlib import Path
from rag_chatbot import MultilingualRAGChatbot

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Multilingual RAG Chatbot API",
    description="API for multilingual RAG chatbot with voice support",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global chatbot instance
chatbot = None

# Pydantic models
class ChatRequest(BaseModel):
    question: str
    language: str = "en"

class ChatResponse(BaseModel):
    answer: str
    sources: List[str]
    language: str
    success: bool

class VoiceResponse(BaseModel):
    text_response: str
    audio_file_path: Optional[str] = None
    question: Optional[str] = None
    sources: List[str]
    success: bool

class HealthCheck(BaseModel):
    status: str
    message: str
    supported_languages: Dict[str, str]

@app.on_event("startup")
async def startup_event():
    """Initialize chatbot on startup"""
    global chatbot
    try:
        # Support both GITHUB_TOKEN (for GitHub Models API) and OPENAI_API_KEY
        api_key = os.getenv("GITHUB_TOKEN") or os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError(
                "Set GITHUB_TOKEN (for GitHub Models API) or OPENAI_API_KEY environment variable"
            )

        documents_path = os.path.join(os.path.dirname(__file__), "documents")

        chatbot = MultilingualRAGChatbot(
            documents_path=documents_path,
            openai_api_key=api_key
        )

        logger.info("Chatbot initialized successfully")

    except Exception as e:
        logger.error(f"Failed to initialize chatbot: {e}")
        raise

@app.get("/", response_model=HealthCheck)
async def root():
    """Root endpoint with health check"""
    if chatbot is None:
        raise HTTPException(status_code=503, detail="Chatbot not initialized")

    return {
        "status": "healthy",
        "message": "Multilingual RAG Chatbot API is running",
        "supported_languages": chatbot.get_supported_languages()
    }

@app.get("/health", response_model=HealthCheck)
async def health_check():
    """Health check endpoint"""
    if chatbot is None:
        raise HTTPException(status_code=503, detail="Chatbot not initialized")

    return {
        "status": "healthy",
        "message": "Service is operational",
        "supported_languages": chatbot.get_supported_languages()
    }

@app.get("/languages")
async def get_supported_languages():
    """Get list of supported languages"""
    if chatbot is None:
        raise HTTPException(status_code=503, detail="Chatbot not initialized")

    return chatbot.get_supported_languages()

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Chat endpoint for text-based queries

    Args:
        request: ChatRequest with question and language code

    Returns:
        ChatResponse with answer and sources
    """
    if chatbot is None:
        raise HTTPException(status_code=503, detail="Chatbot not initialized")

    try:
        # Validate language
        supported_langs = chatbot.get_supported_languages()
        if request.language not in supported_langs:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported language. Supported: {list(supported_langs.keys())}"
            )

        # Process question
        response = chatbot.ask_question(request.question, request.language)

        return response

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.post("/chat/voice", response_model=VoiceResponse)
async def voice_chat_endpoint(
    language: str = Form("en"),
    audio_file: Optional[UploadFile] = File(None)
):
    """
    Voice chat endpoint for audio queries

    Args:
        language: Target language code
        audio_file: Optional audio file upload

    Returns:
        VoiceResponse with text and audio response
    """
    if chatbot is None:
        raise HTTPException(status_code=503, detail="Chatbot not initialized")

    try:
        # Validate language
        supported_langs = chatbot.get_supported_languages()
        if language not in supported_langs:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported language. Supported: {list(supported_langs.keys())}"
            )

        audio_file_path = None

        if audio_file:
            # Save uploaded audio file temporarily
            with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp_file:
                content = await audio_file.read()
                tmp_file.write(content)
                audio_file_path = tmp_file.name

        # Process voice query
        response = chatbot.process_voice_query(audio_file_path, language)

        # Clean up temporary file
        if audio_file_path and os.path.exists(audio_file_path):
            os.unlink(audio_file_path)

        return {
            "text_response": response["text_response"],
            "audio_file_path": response.get("audio_response"),
            "question": response.get("question"),
            "sources": response.get("sources", []),
            "success": response["success"]
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in voice chat endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/audio/{audio_filename}")
async def get_audio_file(audio_filename: str):
    """
    Serve audio files generated by text-to-speech

    Args:
        audio_filename: Name of the audio file

    Returns:
        Audio file response
    """
    file_path = Path(audio_filename)

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")

    return FileResponse(
        file_path,
        media_type="audio/mpeg",
        filename=audio_filename
    )

@app.get("/documents")
async def list_documents():
    """List available PDF documents"""
    documents_path = os.path.join(os.path.dirname(__file__), "documents")
    pdf_files = list(Path(documents_path).glob("*.pdf"))

    return {
        "documents": [{
            "name": file.name,
            "size": file.stat().st_size,
            "path": str(file)
        } for file in pdf_files]
    }

# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

if __name__ == "__main__":
    uvicorn.run(
        "fastapi_backend:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )