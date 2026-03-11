# Project Folder Structure
## Smart Community Health Surveillance System (Next.js + Firebase)

This document outlines the complete folder structure for the project, organized for a 24-hour hackathon with separate backend and frontend developers. The structure follows Next.js conventions and keeps concerns separated for easy collaboration.

```
smart-health-surveillance/
├── .env.local                    # Environment variables (local)
├── .env.example                   # Example environment variables
├── .gitignore                     # Git ignore file
├── package.json                   # Dependencies and scripts
├── README.md                      # Project documentation
├── firebase.json                   # Firebase configuration
├── firestore.rules                 # Firestore security rules
├── firestore.indexes.json          # Firestore indexes
├── storage.rules                   # Firebase Storage rules
│
├── public/                         # Static assets
│   ├── images/                     # Images, logos, icons
│   ├── favicon.ico                 # Site favicon
│   └── manifest.json                # Web app manifest
│
├── src/                            # Source code
│   ├── pages/                      # Next.js pages (file-based routing)
│   │   ├── _app.js                  # App wrapper (providers, global styles)
│   │   ├── _document.js             # Custom Document
│   │   ├── index.js                  # Landing page
│   │   │
│   │   ├── auth/                     # Authentication pages
│   │   │   ├── login.js               # Login page
│   │   │   └── signup.js              # Signup page with role selection
│   │   │
│   │   ├── dashboard/                 # Role-based dashboards
│   │   │   ├── citizen.js              # Citizen dashboard
│   │   │   ├── asha.js                  # ASHA worker dashboard
│   │   │   └── hospital.js              # Hospital dashboard
│   │   │
│   │   ├── alerts/                    # Alert pages
│   │   │   └── [id].js                 # Alert details page
│   │   │
│   │   ├── articles/                  # Article pages
│   │   │   └── [id].js                 # Article details page
│   │   │
│   │   ├── surveys/                   # Survey pages
│   │   │   └── [id].js                 # Survey response page
│   │   │
│   │   ├── reports/                   # Citizen reports
│   │   │   └── new.js                   # New report form
│   │   │
│   │   ├── patients/                  # Hospital patient management
│   │   │   ├── index.js                 # Patient list
│   │   │   ├── new.js                   # Add patient
│   │   │   └── [id].js                  # Patient details/edit
│   │   │
│   │   ├── profile.js                  # User profile page
│   │   └── notifications.js            # Notifications inbox
│   │
│   ├── api/                          # API routes (backend)
│   │   ├── auth/                       # Authentication endpoints
│   │   │   ├── signup.js                # POST - Register new user
│   │   │   ├── login.js                  # POST - Login (optional if using client SDK)
│   │   │   └── me.js                     # GET - Current user profile
│   │   │
│   │   ├── users/                      # User management
│   │   │   ├── profile.js                # PUT - Update profile
│   │   │   └── community.js              # GET - List citizens (ASHA only)
│   │   │
│   │   ├── cases/                      # Disease case management
│   │   │   ├── index.js                  # GET (list), POST (create)
│   │   │   └── [caseId].js               # GET, PUT, DELETE single case
│   │   │
│   │   ├── patients/                   # Hospital patient records
│   │   │   ├── index.js                  # GET (list), POST (create)
│   │   │   └── [patientId].js            # GET, PUT, DELETE single patient
│   │   │
│   │   ├── alerts/                     # Alert management
│   │   │   ├── index.js                  # GET (list), POST (create)
│   │   │   └── [alertId].js              # GET single alert
│   │   │
│   │   ├── sensors/                    # IoT sensor data
│   │   │   ├── readings.js               # POST (ingest), GET (query)
│   │   │   └── devices.js                # GET list of devices
│   │   │
│   │   ├── surveys/                    # Survey management
│   │   │   ├── index.js                  # GET (list), POST (create)
│   │   │   ├── [surveyId].js             # GET single survey
│   │   │   ├── [surveyId]/respond.js     # POST submit response
│   │   │   └── [surveyId]/results.js     # GET aggregated results
│   │   │
│   │   ├── articles/                    # Health articles
│   │   │   ├── index.js                  # GET (list), POST (create)
│   │   │   └── [articleId].js            # GET, PUT, DELETE single article
│   │   │
│   │   ├── citizen-reports/             # Citizen problem reports
│   │   │   ├── index.js                  # GET (user's reports), POST (create)
│   │   │   └── [reportId].js             # PUT update status
│   │   │
│   │   ├── notifications/                # Notification endpoints
│   │   │   ├── index.js                  # GET user's notifications
│   │   │   ├── send.js                   # POST send notification
│   │   │   └── [notificationId]/read.js  # PUT mark as read
│   │   │
│   │   ├── ai/                          # AI integration
│   │   │   ├── predict.js                # POST trigger prediction
│   │   │   └── predictions.js            # GET recent predictions
│   │   │
│   │   └── chatbot/                      # Chatbot webhook
│   │       └── webhook.js                 # POST handle chatbot requests
│   │
│   ├── components/                    # Reusable React components
│   │   ├── common/                     # Shared components
│   │   │   ├── Navbar.js                # Navigation bar
│   │   │   ├── Footer.js                # Footer
│   │   │   ├── Layout.js                # Layout wrapper
│   │   │   ├── LoadingSpinner.js        # Loading indicator
│   │   │   ├── ErrorBoundary.js         # Error handling
│   │   │   └── ChatbotButton.js         # Floating chatbot button
│   │   │
│   │   ├── auth/                        # Authentication components
│   │   │   ├── RoleSelector.js          # Role selection cards
│   │   │   ├── SignupForm.js            # Signup form (dynamic by role)
│   │   │   └── LoginForm.js             # Login form
│   │   │
│   │   ├── dashboard/                   # Dashboard components
│   │   │   ├── citizen/                  # Citizen dashboard components
│   │   │   │   ├── PersonalAlert.js      # Personal alert card
│   │   │   │   ├── CityHeatmap.js        # Heatmap visualization
│   │   │   │   ├── ArticleFeed.js        # Health articles list
│   │   │   │   ├── ReportProblemButton.js # Quick report button
│   │   │   │   └── SurveyList.js         # Active surveys
│   │   │   │
│   │   │   ├── asha/                     # ASHA dashboard components
│   │   │   │   ├── QuickActions.js       # Action buttons row
│   │   │   │   ├── CommunityList.js      # Citizens in area
│   │   │   │   ├── ActiveCasesTable.js   # Cases table
│   │   │   │   ├── SurveyManager.js      # Survey creation/listing
│   │   │   │   └── NotificationSender.js # Send notifications form
│   │   │   │
│   │   │   └── hospital/                 # Hospital dashboard components
│   │   │       ├── SummaryCards.js       # Stats cards
│   │   │       ├── PatientTable.js       # Patient list with actions
│   │   │       ├── PatientForm.js        # Add/edit patient form
│   │   │       └── CaseReporter.js       # Quick case reporting
│   │   │
│   │   ├── alerts/                      # Alert components
│   │   │   ├── AlertCard.js             # Single alert card
│   │   │   ├── AlertList.js             # List of alerts
│   │   │   └── Heatmap.js               # Reusable heatmap component
│   │   │
│   │   ├── articles/                    # Article components
│   │   │   ├── ArticleCard.js           # Article preview card
│   │   │   └── ArticleDetail.js         # Full article view
│   │   │
│   │   ├── surveys/                     # Survey components
│   │   │   ├── SurveyCard.js            # Survey preview
│   │   │   ├── SurveyForm.js            # Dynamic survey form
│   │   │   └── SurveyResults.js         # Results visualization
│   │   │
│   │   ├── forms/                       # Reusable form components
│   │   │   ├── Input.js                 # Text input
│   │   │   ├── Select.js                # Dropdown select
│   │   │   ├── Textarea.js              # Multi-line input
│   │   │   ├── RadioGroup.js            # Radio buttons
│   │   │   ├── Checkbox.js              # Checkbox
│   │   │   ├── FileUpload.js            # File upload with preview
│   │   │   └── FormError.js             # Error message display
│   │   │
│   │   ├── chatbot/                     # Chatbot components
│   │   │   ├── ChatWindow.js            # Chat interface
│   │   │   ├── MessageBubble.js         # Individual message
│   │   │   └── QuickReplies.js          # Suggested questions
│   │   │
│   │   └── ui/                          # Pure UI components
│   │       ├── Button.js                # Reusable button
│   │       ├── Card.js                  # Card container
│   │       ├── Badge.js                 # Status badge (risk level)
│   │       ├── Modal.js                 # Modal dialog
│   │       ├── Tabs.js                  # Tab navigation
│   │       └── Table.js                 # Data table with sorting
│   │
│   ├── lib/                           # Utility functions and configuration
│   │   ├── firebase/                   # Firebase setup
│   │   │   ├── client.js                # Firebase client SDK (frontend)
│   │   │   ├── admin.js                 # Firebase Admin SDK (backend)
│   │   │   └── auth.js                  # Auth helpers
│   │   │
│   │   ├── api/                        # API client utilities
│   │   │   ├── axios.js                 # Axios instance with interceptors
│   │   │   └── endpoints.js             # API endpoint constants
│   │   │
│   │   ├── hooks/                      # Custom React hooks
│   │   │   ├── useAuth.js               # Authentication hook
│   │   │   ├── useUser.js               # User data hook
│   │   │   ├── useAlerts.js             # Real-time alerts hook
│   │   │   ├── useCases.js              # Cases data hook
│   │   │   └── useNotifications.js      # Notifications hook
│   │   │
│   │   ├── context/                     # React Context providers
│   │   │   ├── AuthContext.js           # Auth state context
│   │   │   ├── AlertContext.js          # Global alerts context
│   │   │   └── ThemeContext.js          # Theme/dark mode (optional)
│   │   │
│   │   ├── utils/                       # Helper functions
│   │   │   ├── validators.js            # Form validation schemas
│   │   │   ├── formatters.js            # Date, number formatters
│   │   │   ├── riskCalculator.js        # Risk level helpers
│   │   │   └── mapHelpers.js            # Heatmap data transformation
│   │   │
│   │   └── constants/                   # Application constants
│   │       ├── roles.js                  # User roles
│   │       ├── riskLevels.js             # Risk level definitions
│   │       ├── reportTypes.js            # Citizen report types
│   │       └── notificationTypes.js       # Notification types
│   │
│   ├── styles/                         # Global styles
│   │   ├── globals.css                  # Global CSS (Tailwind imports)
│   │   └── themes/                       # Theme variations (optional)
│   │
│   └── middleware.js                   # Next.js middleware (auth checks, redirects)
│
├── functions/                          # Firebase Cloud Functions (separate)
│   ├── package.json                    # Functions dependencies
│   ├── index.js                        # Main functions entry point
│   ├── ai/                              # AI-related functions
│   │   └── scheduledPredictions.js      # Scheduled risk prediction
│   ├── notifications/                   # Notification triggers
│   │   ├── onAlertCreated.js            # Send notifications on new alert
│   │   └── onCaseReported.js            # Notify ASHA on new case
│   ├── sensors/                         # Sensor data processing
│   │   └── processReading.js            # Process incoming readings
│   └── utils/                           # Shared utilities for functions
│       ├── firebase.js                  # Firebase Admin for functions
│       ├── twilio.js                    # Twilio helper
│       └── email.js                     # Email helper
│
└── scripts/                            # Utility scripts
    ├── seedData.js                      # Seed Firestore with mock data
    ├── simulateSensors.js                # Generate mock sensor readings
    └── deploy.sh                         # Deployment script
```

## Key Points for Collaboration

### Backend Developer (You) will work primarily on:
- `/src/api/` – All API route implementations
- `/lib/firebase/admin.js` – Firebase Admin setup
- `/functions/` – Cloud Functions for AI and notifications
- `/scripts/` – Data seeding and simulation scripts
- Firestore rules and indexes

### Frontend Developer will work primarily on:
- `/src/pages/` – All page components (except API routes)
- `/src/components/` – All React components
- `/lib/firebase/client.js` – Firebase client setup
- `/lib/hooks/` – Custom data fetching hooks
- `/lib/context/` – React Context providers
- `/styles/` – Global styling

### Shared Understanding:
- API routes return JSON responses that the frontend consumes
- Frontend uses Firebase Client SDK for auth and real-time listeners
- Firestore collections structure is agreed upon (see data model in backend plan)
- Environment variables are shared (API keys, service accounts)

## Important Files Explained

### `src/middleware.js`
Handles authentication redirects and role-based route protection. Example:
```javascript
import { NextResponse } from 'next/server'

export function middleware(request) {
  // Check if user is authenticated and has correct role for the route
  // Redirect to login if not authenticated
  // Redirect to appropriate dashboard if accessing wrong role's page
}
```

### `src/lib/firebase/client.js`
Initializes Firebase client SDK for frontend:
```javascript
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  // From environment variables
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
```

### `src/lib/firebase/admin.js`
Initializes Firebase Admin SDK for backend API routes:
```javascript
import admin from 'firebase-admin'

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  })
}

export const auth = admin.auth()
export const db = admin.firestore()
export const storage = admin.storage()
```

### `.env.example`
```
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY="your_private_key"

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Email (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# AI Service (if using external)
AI_SERVICE_URL=https://your-ai-service.com
AI_API_KEY=your_api_key
```

## Getting Started Commands

```bash
# Clone repository
git clone <repo-url>
cd smart-health-surveillance

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Run development server
npm run dev

# Deploy Firebase functions
cd functions
npm install
firebase deploy --only functions

# Seed mock data (run once)
npm run seed
```

This structure keeps code organized, separates concerns, and allows both developers to work in parallel with minimal conflicts. The frontend developer can build UI components using mock data while the backend developer implements actual API endpoints.