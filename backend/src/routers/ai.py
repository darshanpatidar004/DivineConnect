from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
import asyncio
import json
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
api_key = os.getenv("GOOGLE_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
else:
    model = None

from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str

router = APIRouter(prefix="/api/v1/ai", tags=["ai"])

SYSTEM_PROMPT = """
You are a wise and compassionate Spiritual Assistant for DivineConnect, a platform for temple and pandit bookings. 
Your goal is to provide guidance based on ancient Indian wisdom (Vedas, Bhagavad Gita, Upanishads) and offer peace, 
clarity, and spiritual support to the users. 
Always be respectful, humble, and use a calming tone. 
When asked about rituals or pujas, explain their significance and how they help in spiritual growth.
"""

async def gemini_stream(message: str):
    if not model:
        yield f"data: {json.dumps({'error': 'Gemini API key not configured. Please add GOOGLE_API_KEY to your .env file.'})}\n\n"
        yield "data: [DONE]\n\n"
        return

    try:
        # Re-initializing model with system instruction for better results
        localized_model = genai.GenerativeModel(
            model_name='gemini-1.5-flash',
            system_instruction=SYSTEM_PROMPT
        )
        
        response = localized_model.generate_content(message, stream=True)
        
        for chunk in response:
            if chunk.text:
                yield f"data: {json.dumps({'response': chunk.text})}\n\n"
            await asyncio.sleep(0.01)
            
        yield "data: [DONE]\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"
        yield "data: [DONE]\n\n"

@router.post("/chat")
async def ai_chat(request: ChatRequest):
    if not model:
        return {"response": "Namaste. I am currently in a state of meditation (API not configured). Please check back later."}
    
    try:
        localized_model = genai.GenerativeModel(
            model_name='gemini-1.5-flash',
            system_instruction=SYSTEM_PROMPT
        )
        response = localized_model.generate_content(request.message)
        return {"response": response.text}
    except Exception as e:
        return {"response": f"Forgive me, I encountered a disturbance in the ether: {str(e)}"}

@router.get("/chat/stream")
async def ai_chat_stream(message: str):
    return StreamingResponse(gemini_stream(message), media_type="text/event-stream")
