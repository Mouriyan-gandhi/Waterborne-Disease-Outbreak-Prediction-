# 🌊 Waterborne Disease Outbreak Prediction & Smart Health Surveillance (Project Sanjeevani)

An AI-powered, early-warning surveillance system designed to predict, detect, and prevent waterborne disease outbreaks. By integrating real-time IoT water quality sensors, community reporting, automated risk prediction models, and a multilingual voice-enabled AI RAG (Retrieval-Augmented Generation) chatbot, the platform provides actionable health warnings to citizens, healthcare workers, and hospitals before outbreaks spread.

---

## 🏗️ Architecture & Tech Stack

The platform is designed as a monorepo containing multiple decoupled services:

```mermaid
graph TD
    subgraph Client Layer
        A[Next.js Web Frontend] -->|Browser Auth / REST API| B[Next.js API Gateway]
        A -->|Interactive Chat| C[FastAPI Chatbot Backend]
        A -->|Voice Recording Upload| C
    end

    subgraph Core Backend
        B -->|Read/Write Operations| D[(Firestore Database)]
        B -->|Set Custom Claims| E[Firebase Authentication]
    end

    subgraph Automated Pipeline
        F[Firebase Cloud Functions] -->|onSchedule / daily| G[Outbreak Predictor Engine]
        G -->|Calculate riskScore| D
        G -->|Trigger Alerts| H[Alert Dispatcher]
        F -->|onDocumentCreated| H
        H -->|SMTP HTML Email| I[Nodemailer]
        H -->|SMS Notifications| J[Twilio API]
    end

    subgraph AI RAG Pipeline
        C -->|SentenceTransformers| K[ChromaDB Vector Store]
        C -->|Prompt / Context| L[GitHub Models / GPT-4o-mini]
        C -->|Text-to-Speech| M[gTTS Engine]
        C -->|Speech-to-Text| N[Google Speech Recognition]
    end

    subgraph IoT Layer
        O[IoT Sensor Simulator / ESP32] -->|Push Measurements| D
    end
```

### 1. Frontend (Next.js)
* **Framework**: Next.js 15 (App Router)
* **Styling**: Tailwind CSS & Shadcn/UI
* **Features**: Role-based portals, interactive maps, health article publishers, and a floating voice-to-voice RAG assistant widget.

### 2. Main Backend (Next.js API Gateway & Firebase Services)
* **Database**: Firebase Firestore
* **Auth**: Firebase Auth with Role-Based Custom Claims (`citizen`, `asha`, `hospital`)
* **Route Protection**: Custom Node.js Middleware (`proxy.js`) and token verification wrappers (`withAuth`).

### 3. Serverless Cloud Functions (`backend/functions/`)
* **Triggers**: Firestore Document Listeners (`onAlertCreated`, `onCaseReported`, `processReading`).
* **Cron Jobs**: Scheduled daily jobs calculating mathematical risk levels based on cumulative sensor readings and active cases.
* **Integrations**: Twilio API for automated SMS broadcasts and Nodemailer for HTML email advisories.

### 4. AI RAG Chatbot Backend (`backend/chatbot/`)
* **Framework**: FastAPI (Python 3.10+)
* **Vector Store**: ChromaDB (utilizing `sentence-transformers/all-MiniLM-L6-v2` embeddings)
* **LLM Model**: `gpt-4o-mini` (connected via GitHub Models API or OpenAI API)
* **Speech Capabilities**: Google SpeechRecognition (STT), `gTTS` (TTS), and `deep-translator` supporting English, Hindi (`hi`), Tamil (`ta`), and Telugu (`te`).

### 5. IoT Sensor Layer
* **Simulation**: Ingestion scripts pushing simulated pH, Turbidity, PM2.5, WQI, and Temperature readings per area to test warning pipelines.
* **Hardware Support**: Ready for ESP32 microcontrollers transmitting data via MQTT/HTTP.

---

## 👥 Role-Based Portals

| Role | Access Level / Dashboard Features |
| :--- | :--- |
| **Citizen** | View localized pincode risk level, browse active alerts, complete wellness check-in surveys, submit health reports (symptoms/water quality issues), and consult the AI chatbot. |
| **ASHA Worker** | View regional cases, register/view community directory, post health surveys, draft educational advisories, and trigger Twilio SMS/email broadcasts to local citizens. |
| **Hospital** | CRUD operations on patient records, log disease incident reports, view active regional cases, and monitor city-wide outbreak predictions. |

---

## 🚀 Quick Start & Installation

Ensure you have [Node.js v18+] and [Python v3.10+] installed.

### Step 1: Clone and Set Up Environment Variables
Create a `frontend/.env.local` configuration file:
```env
# Firebase Client SDK Credentials
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id

# Firebase Admin SDK Credentials
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC..."

# Third-Party Integrations
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_smtp_user@gmail.com
SMTP_PASS=your_smtp_app_password

# Chatbot API Route
NEXT_PUBLIC_CHATBOT_API=http://localhost:8000
```

---

### Step 2: Set Up and Run the Next.js App
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend dashboard will run at `http://localhost:3000`.*

---

### Step 3: Run the Python RAG Chatbot
1. Open a new terminal and navigate to the chatbot directory:
   ```bash
   cd backend/chatbot
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv chatbot_env
   # Mac/Linux:
   source chatbot_env/bin/activate
   # Windows:
   .\chatbot_env\Scripts\Activate.ps1
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set your GitHub Token (using GitHub Models API for free model inference) or OpenAI API Key:
   ```bash
   # Mac/Linux:
   export GITHUB_TOKEN="your_github_pat_token"
   # Windows PowerShell:
   $env:GITHUB_TOKEN="your_github_pat_token"
   ```
5. Start the FastAPI microservice:
   ```bash
   python fastapi_backend.py
   ```
   *The Chatbot API runs at `http://localhost:8000`.*

---

### Step 4: Seed Database & Run IoT Simulator
In a separate terminal, run utility scripts to populate the database and simulate incoming real-time IoT feeds:
```bash
# Seed initial mock data (Users, Alerts, Patients, Wellness articles)
node backend/scripts/seedData.js

# Start the IoT sensor simulator feeding readings to Firestore
node backend/scripts/simulateSensors.js 5000
```

---

## 📡 API Endpoints Reference

### Next.js API Routes (Serverless Gateway)
* `POST /api/auth/signup`: Registers users, sets Custom User Claims.
* `GET/POST /api/alerts`: Lists/creates warning alerts for active pincodes.
* `GET/POST /api/sensors/readings`: Fetches/submits physical water sensor variables.

### FastAPI AI Chatbot Endpoints
* `POST /chat`: Query-response in English, Hindi, Tamil, or Telugu.
* `POST /chat/voice`: Uploads audio `.wav` recordings, transcribes, queries vectors, and returns synthesized audio streams.
* `GET /audio/{filename}`: Downloads and streams text-to-speech audio files.
* `GET /documents`: Lists resources currently indexing vector stores.

---

## 🔒 Security & Rules
- **Firestore Guard**: Rules are enforced in `firestore.rules`.
- **Custom Claims**: Auth claims (`role`) are checked dynamically via `withAuth` and client routes are protected server-side in `proxy.js`.
