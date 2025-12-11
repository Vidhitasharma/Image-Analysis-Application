from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse
import google.generativeai as genai
from PIL import Image
import io
import os
import json
import logging
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from dotenv import load_dotenv
import base64

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Configure Gemini API
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    logger.error("GEMINI_API_KEY not found in environment variables")
    raise ValueError("GEMINI_API_KEY not found")

genai.configure(api_key=api_key)

# Create FastAPI app
app = FastAPI(
    title="Gemini Image Analysis API",
    description="Full-stack image analysis application using Google Gemini Vision API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files
app.mount("/static", StaticFiles(directory="frontend/static"), name="static")

# Create outputs directory
os.makedirs("outputs", exist_ok=True)

# Models
class AnalysisResponse(BaseModel):
    success: bool
    analysis: Optional[str] = None
    timestamp: str
    error: Optional[str] = None
    image_name: Optional[str] = None

class BatchAnalysisResponse(BaseModel):
    success: bool
    results: List[AnalysisResponse]
    total: int
    successful: int
    failed: int

# Helper functions
def analyze_image_with_gemini(image_bytes: bytes, prompt: str, model_name: str = "models/gemini-2.5-flash") -> str:
    """Analyze image using Gemini Vision API"""
    try:
        model = genai.GenerativeModel(model_name)
        
        response = model.generate_content([
            prompt,
            {
                "mime_type": "image/jpeg",
                "data": image_bytes
            }
        ])
        
        return response.text
    except Exception as e:
        logger.error(f"Gemini API error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

def save_analysis_result(image_name: str, analysis: str) -> str:
    """Save analysis result to file"""
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"outputs/{image_name}_{timestamp}.json"
    
    result = {
        "image_name": image_name,
        "timestamp": timestamp,
        "analysis": analysis
    }
    
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(result, f, indent=2, ensure_ascii=False)
    
    return filename

# Routes
@app.get("/")
async def read_root():
    """Serve the main frontend page"""
    return FileResponse("frontend/index.html")

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "Gemini Image Analysis API"}

@app.get("/api/models")
async def list_models():
    """List available Gemini models"""
    try:
        models = []
        for model in genai.list_models():
            if 'generateContent' in model.supported_generation_methods:
                models.append({
                    "name": model.name,
                    "display_name": model.display_name if hasattr(model, 'display_name') else model.name
                })
        return {"models": models}
    except Exception as e:
        logger.error(f"Error listing models: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_image(
    file: UploadFile = File(...),
    mode: str = "comprehensive",
    save_result: bool = True
):
    """
    Analyze a single image
    
    Modes:
    - comprehensive: Full analysis with OCR and structured output
    - ocr: Text extraction only
    - description: Natural language description only
    - objects: Object detection and description
    """
    try:
        # Read image
        image_bytes = await file.read()
        
        # Validate image
        try:
            img = Image.open(io.BytesIO(image_bytes))
            img.verify()
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        # Define prompts based on mode
        prompts = {
            "comprehensive": """
Analyze this image and provide:

1. A natural language explanation of what is happening in this image.
2. Extract every piece of text visible in the image (OCR).
3. Convert the extracted information into structured JSON with useful fields.

Format your response clearly with these three sections.
            """,
            "ocr": "Extract all text visible in this image. Provide the text in a structured format.",
            "description": "Provide a detailed description of what you see in this image.",
            "objects": "Identify and describe all objects, people, and notable elements in this image."
        }
        
        prompt = prompts.get(mode, prompts["comprehensive"])
        
        # Analyze image
        logger.info(f"Analyzing image: {file.filename} with mode: {mode}")
        analysis = analyze_image_with_gemini(image_bytes, prompt)
        
        # Save result if requested
        if save_result:
            save_analysis_result(file.filename, analysis)
        
        return AnalysisResponse(
            success=True,
            analysis=analysis,
            timestamp=datetime.now().isoformat(),
            image_name=file.filename
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing image: {str(e)}")
        return AnalysisResponse(
            success=False,
            timestamp=datetime.now().isoformat(),
            error=str(e),
            image_name=file.filename
        )

@app.post("/api/batch-analyze", response_model=BatchAnalysisResponse)
async def batch_analyze(
    files: List[UploadFile] = File(...),
    mode: str = "comprehensive"
):
    """Analyze multiple images in batch"""
    results = []
    successful = 0
    failed = 0
    
    for file in files:
        try:
            result = await analyze_image(file, mode=mode, save_result=True)
            if result.success:
                successful += 1
            else:
                failed += 1
            results.append(result)
        except Exception as e:
            logger.error(f"Batch analysis error for {file.filename}: {str(e)}")
            results.append(AnalysisResponse(
                success=False,
                timestamp=datetime.now().isoformat(),
                error=str(e),
                image_name=file.filename
            ))
            failed += 1
    
    return BatchAnalysisResponse(
        success=True,
        results=results,
        total=len(files),
        successful=successful,
        failed=failed
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
