# 🚀 Multilingual RAG Chatbot - Complete Execution Guide

This guide provides step-by-step instructions to set up, run, and test the multilingual RAG chatbot with voice support.

## 📋 Prerequisites

- Python 3.8+
- OpenAI API key
- Windows/Linux/macOS
- Basic terminal knowledge

## 🏗️ Project Structure

```
chatbot/
├── chatbot_env/          # Virtual environment
├── documents/            # PDF documents for RAG
├── rag_chatbot.py        # Main chatbot implementation
├── fastapi_backend.py    # FastAPI REST API server
├── test_chatbot.py       # Testing script
├── requirements.txt       # Python dependencies
├── EXECUTION_GUIDE.md    # This guide
└── chroma_db/           # Vector database (auto-created)
```

## 🎯 Step 1: Set Up Virtual Environment

### Open PowerShell/Command Prompt
```powershell
cd "c:\Users\shaur\OneDrive\Desktop\astrax\backend\chatbot"
```

### Create Virtual Environment
```powershell
python -m venv chatbot_env
```

### Activate Virtual Environment
```powershell
# PowerShell:
.\chatbot_env\Scripts\Activate.ps1

# Command Prompt:
.\chatbot_env\Scripts\activate.bat
```

You should see `(chatbot_env)` in your terminal prompt.

## 📦 Step 2: Install Dependencies

```powershell
pip install -r requirements.txt
```

**Troubleshooting Tips:**
- If you get errors, try: `pip install --upgrade pip`
- For Windows audio issues: Install [Microsoft Visual C++ Redistributable](https://aka.ms/vs/16/release/vc_redist.x64.exe)
- For PyAudio issues: `pip install pipwin` then `pipwin install pyaudio`

## 🔑 Step 3: Set Up API Key

### Option A: Environment Variable (Recommended)
```powershell
$env:OPENAI_API_KEY="your-openai-api-key-here"
```

### Option B: Modify Code (Temporary)
Edit `rag_chatbot.py` line near the top:
```python
os.environ["OPENAI_API_KEY"] = "your-openai-api-key-here"
```

## 🧪 Step 4: Test Chatbot Functionality

```powershell
python test_chatbot.py
```

**Expected Output:**
- ✅ Chatbot initialization
- ✅ English query test
- ✅ Hindi query test  
- ✅ Tamil query test
- ✅ Telugu query test
- ✅ Supported languages list

## 🌐 Step 5: Start API Server

```powershell
python fastapi_backend.py
```

**Server will start at:** http://localhost:8000

## 📡 Step 6: Test API Endpoints

### Using curl (PowerShell):

**1. Health Check:**
```powershell
curl http://localhost:8000/health
```

**2. Supported Languages:**
```powershell
curl http://localhost:8000/languages
```

**3. English Chat:**
```powershell
$body = @{
    question = "What are public health guidelines for floods?"
    language = "en"
} | ConvertTo-Json

curl -X POST http://localhost:8000/chat `
  -H "Content-Type: application/json" `
  -Body $body
```

**4. Hindi Chat:**
```powershell
$body = @{
    question = "What are public health guidelines for floods?"
    language = "hi"
} | ConvertTo-Json

curl -X POST http://localhost:8000/chat `
  -H "Content-Type: application/json" `
  -Body $body
```

## 🎤 Step 7: Voice Features Testing

### Voice processing requires additional setup:

**Install audio dependencies:**
```powershell
# For Windows:
pip install pipwin
pipwin install pyaudio

# For Linux/macOS:
pip install pyaudio
```

**Test voice functionality:**
The API supports voice file uploads to `/chat/voice` endpoint.

## 🐛 Troubleshooting Common Issues

### 1. Module Not Found Errors
```powershell
# Reinstall dependencies
pip uninstall -r requirements.txt -y
pip install -r requirements.txt
```

### 2. API Key Issues
```powershell
# Verify API key is set
echo $env:OPENAI_API_KEY
```

### 3. Port Already in Use
```powershell
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### 4. Audio Issues
- Install required system audio libraries
- Check microphone permissions

## 🚀 Production Deployment

### For production use:

1. **Use proper environment management**
2. **Set up process manager** (PM2, systemd)
3. **Configure reverse proxy** (Nginx, Apache)
4. **Implement authentication**
5. **Set up monitoring and logging**

### Example production command:
```powershell
uvicorn fastapi_backend:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📊 API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Root endpoint with health check |
| GET | `/health` | Health check with status |
| GET | `/languages` | List supported languages |
| POST | `/chat` | Text-based chat |
| POST | `/chat/voice` | Voice-based chat with file upload |
| GET | `/audio/{filename}` | Get generated audio files |
| GET | `/documents` | List available PDF documents |

## 🎨 Frontend Integration

The API is ready for frontend integration. Example frontend code:

```javascript
// JavaScript fetch example
const response = await fetch('http://localhost:8000/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    question: 'Your question here',
    language: 'hi' // or 'en', 'ta', 'te'
  })
});

const data = await response.json();
console.log(data.answer);
```

## 📝 Next Steps

1. **Develop React/Next.js frontend** with shadcn components
2. **Add voice recording functionality**
3. **Implement user authentication**
4. **Add conversation history**
5. **Deploy to production server**

## 🆘 Support

If you encounter issues:

1. Check the terminal output for error messages
2. Verify all dependencies are installed
3. Ensure OpenAI API key is valid
4. Check that PDF files exist in the documents folder

---

**Happy coding! 🎉**

This chatbot provides a solid foundation for multilingual RAG applications with voice support. The architecture is modular and ready for production deployment.