# Astrax Health – Smart Community Health Surveillance

Astrax Health is an AI-powered early warning system designed for water-borne disease prevention. It combines real-time IoT water quality sensors, community reporting, and a multilingual AI RAG chatbot to detect and prevent outbreaks before they spread.

## 🏗️ Architecture & Tech Stack

Astrax is built as a monorepo consisting of multiple interconnected systems:

### 1. Frontend (Next.js)
*   **Framework**: Next.js 15 (App Router)
*   **Styling**: Tailwind CSS & Shadcn UI
*   **Features**: Interactive Dashboard, AI Risk Predictions, Real-time Alerts, and a global Multilingual Voice-enabled RAG Chatbot.

### 2. Main Backend (Node.js / Express)
*   **Framework**: Express.js
*   **Database**: Firebase Admin SDK (Firestore / Auth)
*   **Features**: Handles user authentication, community health reports, Twilio SMS alerts, and Email notifications.

### 3. AI RAG Chatbot Backend (Python / FastAPI)
*   **Framework**: FastAPI
*   **AI/LLM**: GPT-4o-mini (via GitHub Models API)
*   **Vector DB & Retrieval**: ChromaDB, HuggingFace Embeddings (`all-MiniLM-L6-v2`), LangChain
*   **Features**: Multilingual RAG (English, Hindi, Telugu, Tamil), Voice-to-Text, Text-to-Speech (`gTTS`), fetching context from local medical PDFs.

### 4. Hardware / IoT (ESP32)
*   **Language**: C++ (Arduino IDE compatible)
*   **Hardware**: ESP32 Microcontroller
*   **Sensors**: pH, Turbidity, Temperature
*   **Features**: Reads real-time water quality metrics and publishes them to the backend via MQTT.

---

## 🚀 Getting Started

Follow these step-by-step instructions to run the Astrax Health platform locally.

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18+)
*   [Python](https://www.python.org/) (v3.10+)
*   Git

### Phase 1: Running the Main Backend (Express)
The Express backend handles the core database and user authentication.

```bash
cd backend
npm install
```
**Environment Variables (`backend/.env`):**
Create a `.env` file from the example and fill in your Firebase Admin credentials, Twilio keys, and SendGrid/Nodemailer config.
```bash
npm run dev
```
*The Express server will start on `http://localhost:5000`.*

### Phase 2: Running the AI RAG Chatbot (FastAPI)
The Python backend processes the chatbot queries, handles multilingual translations, and interfaces with the LLM.

```bash
cd backend/chatbot
# Create and activate a virtual environment
python -m venv chatbot_env
# Windows:
.\chatbot_env\Scripts\Activate.ps1
# Mac/Linux:
source chatbot_env/bin/activate

# Install dependencies
pip install -r requirements.txt
```
**Environment Variables:**
This backend uses the GitHub Models API for free inference. You need a GitHub Personal Access Token (PAT).
```powershell
# Windows
$env:GITHUB_TOKEN="your_github_pat_here"

# Mac/Linux
export GITHUB_TOKEN="your_github_pat_here"
```
Run the FastAPI server:
```bash
python fastapi_backend.py
```
*The FastAPI server will start on `http://localhost:8000`.*

### Phase 3: Running the Frontend (Next.js)
The frontend dashboard and the client-facing UI.

```bash
cd frontend
npm install
```
**Environment Variables (`frontend/.env.local`):**
Make sure the frontend knows where both backends are running.
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CHATBOT_API=http://localhost:8000
```
Run the development server:
```bash
npm run dev
```
*The Next.js app will start on `http://localhost:3000` (or `3001` if port is busy).*

## 🤝 Team Workflow

| Sub-system | Directory | Recommended Branch Prefix |
| :--- | :--- | :--- |
| **Frontend** | `frontend/` | `feat/frontend-*` |
| **Node Backend** | `backend/` | `feat/backend-core-*` |
| **Python RAG** | `backend/chatbot/` | `feat/backend-ai-*` |
| **IoT Hardware** | `backend/hardware/` | `feat/iot-*` |

Merge all approved changes into the `main` branch via Pull Requests.
