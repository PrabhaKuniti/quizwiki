from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone
import requests
from bs4 import BeautifulSoup
import json
import re
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    answer: str
    difficulty: str
    explanation: str

class KeyEntities(BaseModel):
    people: List[str] = []
    organizations: List[str] = []
    locations: List[str] = []

class QuizGenerateRequest(BaseModel):
    url: str

class QuizResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    url: str
    title: str
    summary: str
    key_entities: Dict[str, List[str]]
    sections: List[str]
    quiz: List[Dict[str, Any]]
    related_topics: List[str]
    date_generated: str

class QuizHistoryItem(BaseModel):
    id: str
    url: str
    title: str
    date_generated: str

# Wikipedia Scraper
def scrape_wikipedia(url: str) -> tuple[str, str, str]:
    """Scrape Wikipedia article and return cleaned content, title, and summary"""
    try:
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Get title
        title_elem = soup.find('h1', class_='firstHeading') or soup.find('h1')
        title = title_elem.get_text().strip() if title_elem else "Unknown Article"
        
        # Get main content
        content_div = soup.find('div', {'id': 'mw-content-text'})
        if not content_div:
            raise ValueError("Could not find article content")
        
        # Remove unwanted elements
        for element in content_div.find_all(['sup', 'table', 'style', 'script', 'div.navbox', 'div.reflist']):
            element.decompose()
        
        # Extract paragraphs
        paragraphs = content_div.find_all('p')
        text_content = '\n\n'.join([p.get_text().strip() for p in paragraphs if p.get_text().strip()])
        
        # Get summary (first 2-3 paragraphs)
        summary_text = '\n'.join([p.get_text().strip() for p in paragraphs[:3] if p.get_text().strip()])
        summary = summary_text[:500] + "..." if len(summary_text) > 500 else summary_text
        
        # Clean text
        text_content = re.sub(r'\[\d+\]', '', text_content)
        text_content = re.sub(r'\s+', ' ', text_content)
        
        return text_content[:8000], title, summary  # Limit content length for LLM
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to scrape Wikipedia: {str(e)}")

# LLM Quiz Generator
async def generate_quiz_with_llm(content: str, title: str) -> Dict[str, Any]:
    """Generate quiz using Gemini via emergentintegrations"""
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise ValueError("EMERGENT_LLM_KEY not found in environment")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"quiz-gen-{uuid.uuid4()}",
            system_message="You are an expert quiz generator. Generate educational quizzes based on Wikipedia articles."
        ).with_model("gemini", "gemini-2.0-flash")
        
        prompt = f"""Based on this Wikipedia article about "{title}", generate a comprehensive quiz.

Article content:
{content}

Generate a JSON response with the following structure:
{{
  "summary": "A brief 2-3 sentence summary of the article",
  "key_entities": {{
    "people": ["list of important people mentioned"],
    "organizations": ["list of organizations"],
    "locations": ["list of locations"]
  }},
  "sections": ["list of main topic sections covered"],
  "quiz": [
    {{
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Correct option text",
      "difficulty": "easy/medium/hard",
      "explanation": "Brief explanation of the answer"
    }}
  ],
  "related_topics": ["list of 5-7 related Wikipedia topics for further reading"]
}}

Generate 7-10 diverse questions covering different aspects of the article.
Mix difficulty levels (easy, medium, hard).
Ensure all questions are factually grounded in the article content.
Return ONLY the JSON, no additional text."""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Parse JSON from response
        json_match = re.search(r'\{[\s\S]*\}', response)
        if json_match:
            quiz_data = json.loads(json_match.group())
            return quiz_data
        else:
            raise ValueError("Invalid JSON response from LLM")
            
    except Exception as e:
        logging.error(f"LLM generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate quiz: {str(e)}")

# API Endpoints
@api_router.post("/generate_quiz", response_model=QuizResponse)
async def generate_quiz(request: QuizGenerateRequest):
    """Generate a quiz from a Wikipedia URL"""
    try:
        # Validate URL
        if 'wikipedia.org/wiki/' not in request.url:
            raise HTTPException(status_code=400, detail="Please provide a valid Wikipedia article URL")
        
        # Scrape Wikipedia
        content, title, scraped_summary = scrape_wikipedia(request.url)
        
        # Generate quiz with LLM
        quiz_data = await generate_quiz_with_llm(content, title)
        
        # Create quiz record
        quiz_id = str(uuid.uuid4())
        date_generated = datetime.now(timezone.utc).isoformat()
        
        quiz_record = {
            "id": quiz_id,
            "url": request.url,
            "title": title,
            "summary": quiz_data.get('summary', scraped_summary),
            "key_entities": quiz_data.get('key_entities', {}),
            "sections": quiz_data.get('sections', []),
            "quiz": quiz_data.get('quiz', []),
            "related_topics": quiz_data.get('related_topics', []),
            "scraped_content": content,
            "date_generated": date_generated
        }
        
        # Save to database
        await db.quizzes.insert_one(quiz_record)
        
        # Return response (exclude scraped_content from response)
        response_data = {k: v for k, v in quiz_record.items() if k != 'scraped_content' and k != '_id'}
        return QuizResponse(**response_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error generating quiz: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/history", response_model=List[QuizHistoryItem])
async def get_quiz_history():
    """Get list of all generated quizzes"""
    try:
        quizzes = await db.quizzes.find(
            {},
            {"_id": 0, "id": 1, "url": 1, "title": 1, "date_generated": 1}
        ).sort("date_generated", -1).to_list(1000)
        
        return [QuizHistoryItem(**quiz) for quiz in quizzes]
    except Exception as e:
        logging.error(f"Error fetching history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/quiz/{quiz_id}", response_model=QuizResponse)
async def get_quiz_by_id(quiz_id: str):
    """Get a specific quiz by ID"""
    try:
        quiz = await db.quizzes.find_one({"id": quiz_id}, {"_id": 0})
        
        if not quiz:
            raise HTTPException(status_code=404, detail="Quiz not found")
        
        # Remove scraped_content from response
        response_data = {k: v for k, v in quiz.items() if k != 'scraped_content'}
        return QuizResponse(**response_data)
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching quiz: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/")
async def root():
    return {"message": "AI Wiki Quiz Generator API"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()