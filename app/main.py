import os
import uuid
from fastapi import FastAPI, Request, Response, Cookie
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from .ai_services import get_ai_response

app = FastAPI(title="AI Chatbot Kesehatan Specialist Tidur")

# Mount folder static untuk CSS/JS
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Setup template engine HTML (Jinja2)
templates = Jinja2Templates(directory="app/templates")

# Skema data input menggunakan Pydantic (Pengganti request.get_json() di Flask)
class ChatMessage(BaseModel):
  message: str

# Route untuk menampilkan halaman web chat
@app.get("/", response_class=HTMLResponse)
async def index(request: Request, response: Response, session_id: str = Cookie(None)):
  # Jika pengguna belum punya cookie session_id, buat baru
  if not session_id:
      session_id = str(uuid.uuid4())
      response.set_cookie(key="session_id", value=session_id, httponly=True)
  
  # PERBAIKAN DI SINI: Gunakan parameter 'request' langsung sebelum dictionary konteks
  return templates.TemplateResponse(request, "index.html")

# Endpoint API untuk menerima pesan chat (POST)
@app.post("/send_message")
async def send_message(payload: ChatMessage, session_id: str = Cookie(None)):
  user_message = payload.message
  
  if not user_message:
    return JSONResponse(status_code=400, content={"error": "Pesan tidak boleh kosong"})
  
  # Gunakan session_id dari cookie, jika tidak ada gunakan default
  thread_id = session_id or "default-fastapi-session"
  
  # Panggil fungsi AI (disarankan buat asinkron jika library mendukung, atau biarkan sinkron)
  bot_response = get_ai_response(user_message, session_id=thread_id)
  
  return {"response": bot_response}