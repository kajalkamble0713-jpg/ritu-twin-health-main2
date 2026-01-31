# AYUSH-Twin RituSense - Complete Project Documentation

## 🎯 PROJECT PURPOSE

**AYUSH-Twin RituSense** combines:
- **Ancient Ayurvedic Wisdom**: 3000+ year old health science
- **Modern Technology**: AI/ML rule-based engine
- **Personalized Health**: Digital Twin concept for individual wellness

It helps users understand their **constitutional type (Prakriti)** and predicts **seasonal health risks**, providing **preventive guidance**.

---

## 📊 ARCHITECTURE LAYERS

```
┌─────────────────────────────────────────┐
│  Frontend (React + TypeScript + Vite)  │
│  - Login/Signup pages                   │
│  - Prakriti Assessment (10 questions)   │
│  - Digital Twin Dashboard               │
│  - Patient Tracking & Insights          │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  Ayurveda Engine (TypeScript Logic)    │
│  - Prakriti calculation                 │
│  - Seasonal risk assessment             │
│  - Personalized guidance generation     │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  Backend (Node.js + Express)            │
│  - REST APIs (Auth, Patients, Snapshots)│
│  - Data persistence & validation        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  Database (MongoDB)                     │
│  - User profiles                        │
│  - Patient records                      │
│  - Health snapshots                     │
└─────────────────────────────────────────┘
```

---

## 🔄 USER JOURNEY - STEP BY STEP

### STEP 1️⃣: Authentication (Login/Signup)

**User Input**: Email, name, password

**Process**:
1. User creates account or logs in at `/login` page
2. Backend validates credentials (checks if user exists)
3. Password is hashed using **bcryptjs** for security
4. JWT token generated (expires in 7 days)
5. Token stored in browser's localStorage

**Output**: Authenticated session, access to protected routes

```javascript
// Backend Logic (authController.js)
- Email validation
- Password hashing/comparison
- JWT token generation
- Session management
```

---

### STEP 2️⃣: Prakriti Assessment (10 Questions)

This is the **CORE logic** that determines your constitutional type.

**User Input**: Answers to 10 questions across 5 categories:

| Category | Questions | Logic |
|----------|-----------|-------|
| **Physical Constitution** | Body frame, skin, hair | Identifies outer physical traits |
| **Digestion** | Appetite, digestion | Metabolic tendencies |
| **Sleep & Energy** | Sleep quality, energy level | Daily rhythms |
| **Mental Patterns** | Mind activity, stress response | Psychological type |
| **Preferences** | Temperature preference | Natural inclinations |

**Example Question Flow**:
```
Q: "What best describes your body frame?"
Options:
A) "Thin, light, tall - Vata weight: 3"  
B) "Medium, well-proportioned - Pitta weight: 3"
C) "Large, sturdy - Kapha weight: 3"
```

**Calculation Logic** (in `ayurveda-engine.ts`):

```typescript
1. Each answer has "dosha weights" (vata, pitta, kapha scores)
2. All answers summed: e.g., Vata: 21pts, Pitta: 15pts, Kapha: 9pts
3. Normalized to percentages: Vata: 51%, Pitta: 36%, Kapha: 13%
4. Rank by dominance: Primary=Vata, Secondary=Pitta(if >25%)
5. Calculate confidence (50 + dominance gap)
```

**Output**: **PRAKRITI** (Constitutional Type)
```json
{
  "primary": "vata",
  "secondary": "pitta",
  "scores": { "vata": 51, "pitta": 36, "kapha": 13 },
  "confidence": 85,
  "assessedAt": "2026-01-31"
}
```

---

### STEP 3️⃣: Seasonal Risk Assessment

Once Prakriti is determined, the system calculates **seasonal health risks**.

**Current Season Detection** (automatic based on date):
```typescript
January-March   → Shishira (Late Winter)
March-May       → Vasanta (Spring)
May-July        → Grishma (Summer)
July-September  → Varsha (Monsoon)
September-Nov   → Sharad (Autumn)
November-Jan    → Hemanta (Early Winter)
```

**Risk Calculation Formula** for each Dosha:

```
Base Risk Score = 0

1. Prakriti Risk:
   - If primary dosha: +10 points
   - If score > 40%: +20 points

2. Seasonal Aggravation:
   - If season AGGRAVATES this dosha: +35 points
     Example: Summer aggravates Pitta → +35 for Pitta
   
3. Seasonal Accumulation:
   - If dosha ACCUMULATES in season: +15 points
     Example: Kapha accumulates in Spring → +15 for Kapha

4. Lifestyle Factors (if provided):
   - Low sleep (Vata): +10
   - High stress (Vata/Pitta): +15
   - No exercise (Kapha): +15
   - Heavy diet (Kapha): +10

5. Risk Level Determination:
   - 0-34   → LOW    (Green)
   - 35-59  → MEDIUM (Yellow)
   - 60-100 → HIGH   (Red)
```

**Example Output**:
```json
{
  "dosha": "vata",
  "level": "high",
  "score": 68,
  "factors": [
    "Vata-dominant constitution (51%)",
    "Monsoon naturally aggravates Vata",
    "High stress aggravates Vata"
  ],
  "explanation": "Vata risk is elevated because Monsoon aggravates Vata and your constitution shows 51% Vata tendency."
}
```

---

### STEP 4️⃣: Personalized Guidance Generation

Based on Prakriti + Current Season + Risk Factors, system generates **actionable guidance**.

**Guidance Categories**:
1. **Diet** - Season-specific foods and recipes
2. **Lifestyle** - Daily routines (Dinacharya)
3. **Exercise** - Yoga and physical activities
4. **Routine** - Sleep timing, oil massage timing
5. **Herbs** - Herbal remedies for balance

**Example Guidance for Vata-dominant person in Monsoon**:

| Category | Guidance | Priority |
|----------|----------|----------|
| **Diet** | Warm, grounding foods; avoid cold drinks | ESSENTIAL |
| **Herbs** | Sesame oil massage for grounding | ESSENTIAL |
| **Exercise** | Gentle yoga (calming, not vigorous) | RECOMMENDED |
| **Routine** | Early sleep, consistent wake time | ESSENTIAL |
| **Lifestyle** | Warm environments, avoid drafts | RECOMMENDED |

---

### STEP 5️⃣: Dashboard Visualization

**The Digital Twin Dashboard displays**:

1. **Quick Stats Card**:
   - Primary Prakriti (Vata/Pitta/Kapha)
   - Current Season (Ritu)
   - Highest Risk Dosha

2. **Dosha Balance Indicators**:
   - 3 circular gauges showing Vata, Pitta, Kapha percentages
   - Color-coded by current balance state
   - Visual indication of aggravation levels

3. **Risk Assessment Cards**:
   - 3 cards (one per Dosha)
   - Shows risk level (low/medium/high)
   - Lists contributing factors
   - Provides explanations

4. **Seasonal Information**:
   - Current season characteristics
   - Aggravated/Pacified doshas
   - Seasonal timeline showing all 6 seasons

5. **Personalized Guidance**:
   - Filtered guidance cards
   - Organized by category
   - Priority-based ordering
   - Icon-based visual identification

---

## 🗄️ DATA MODELS

### User Model (MongoDB)
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Patient Model (for practitioners)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  patientName: String,
  age: Number,
  symptoms: String,
  doshaType: String (Vata/Pitta/Kapha/Mixed),
  analysis: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Twin Snapshot Model (historical records)
```javascript
{
  _id: ObjectId,
  patientId: ObjectId,
  balance: {
    vata: Number,
    pitta: Number,
    kapha: Number
  },
  ritu: String,
  riskAssessments: Array,
  capturedAt: Date,
  notes: String
}
```

---

## 🔌 API ENDPOINTS

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login & get JWT token

### Patients Management
- `GET /api/patients?userId={id}` - Fetch all patients
- `POST /api/patients` - Add new patient (auto-generates snapshot)
- `PUT /api/patients/:id` - Update patient info
- `DELETE /api/patients/:id` - Remove patient

### Snapshots
- `GET /api/snapshots/:patientId` - Get patient history
- `POST /api/snapshots` - Create manual snapshot

### Notes
- `POST /api/notes` - Practitioner notes for patients

---

## 🧠 LOGIC FLOW DIAGRAM

```
User Takes Assessment (10 questions)
         ↓
Answers weighted against 3 Doshas
         ↓
Calculate Prakriti (primary + secondary)
         ↓
Determine Current Season (automatic from date)
         ↓
Calculate Risk for each Dosha based on:
  - Prakriti dominance
  - Season aggravation/accumulation
  - Lifestyle factors
         ↓
Generate Risk Levels (Low/Medium/High)
         ↓
Create Personalized Guidance (diet, exercise, routine)
         ↓
Display Digital Twin Dashboard with:
  - Prakriti scores
  - Risk indicators
  - Seasonal info
  - Guidance cards
         ↓
User can track changes over time
```

---

## ⚙️ KEY FEATURES

| Feature | Purpose | Logic |
|---------|---------|-------|
| **Prakriti Assessment** | Determine constitutional type | Rule-based scoring system |
| **Seasonal Risk** | Predict dosha imbalances | Season + Prakriti combination |
| **Personalized Guidance** | Preventive health advice | Risk-based filtering |
| **Digital Twin** | Health record representation | Prakriti + current metrics |
| **Patient Tracking** | Monitor changes | Snapshots over time |
| **Comparative Insights** | See population patterns | Aggregated data analysis |

---

## 🎨 TECHNOLOGY STACK

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS, shadcn/ui |
| **Backend** | Node.js, Express.js, MongoDB, JWT, bcryptjs |
| **Logic Engine** | Pure TypeScript rule-based system |
| **State Management** | React Query, React Context API |
| **Styling** | TailwindCSS with custom Ayurveda color scheme |

---

## 🚀 HOW TO USE

1. **Create Account** → Sign up at `/signup`
2. **Take Assessment** → Answer 10 questions at `/assess`
3. **View Dashboard** → See your Digital Twin analysis
4. **Track Progress** → Visit `/patient-tracking` to monitor changes
5. **Get Guidance** → Follow personalized recommendations
6. **Share Insights** → View population patterns at `/dashboard`

---

## 🔒 SECURITY

- Passwords hashed with **bcryptjs**
- JWT tokens for session management
- Protected routes require authentication
- Bearer token validation on all API calls
- Input validation on both frontend and backend

---

## 📁 PROJECT STRUCTURE

```
ritu-twin-health-main2/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.tsx           # Main dashboard display
│   │   │   ├── PrakritiAssessment.tsx  # 10-question form
│   │   │   ├── DoshaIndicators.tsx     # Dosha visualization
│   │   │   ├── RiskIndicators.tsx      # Risk level cards
│   │   │   ├── GuidanceCards.tsx       # Personalized advice
│   │   │   └── ui/                     # shadcn UI components
│   │   ├── pages/
│   │   │   ├── Landing.tsx             # Home page
│   │   │   ├── Login.tsx               # Authentication
│   │   │   ├── Assessment.tsx          # Assessment page
│   │   │   ├── PatientTracking.tsx     # Patient management
│   │   │   └── PopulationDashboard.tsx # Analytics
│   │   ├── lib/
│   │   │   ├── ayurveda-engine.ts      # Core logic engine
│   │   │   ├── api.ts                  # API calls
│   │   │   └── utils.ts                # Helper functions
│   │   ├── types/
│   │   │   └── ayurveda.ts             # TypeScript interfaces
│   │   └── context/
│   │       └── AuthContext.tsx         # Auth state management
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.ts
│
└── backend/
    ├── controllers/
    │   ├── authController.js           # Auth logic
    │   ├── patientController.js        # Patient CRUD
    │   ├── snapshotController.js       # Snapshot management
    │   └── snapshotHelper.js           # Helper functions
    ├── models/
    │   ├── User.js                     # User schema
    │   ├── Patient.js                  # Patient schema
    │   ├── PractitionerNotes.js        # Notes schema
    │   └── TwinSnapshot.js             # Snapshot schema
    ├── routes/
    │   ├── authRoutes.js
    │   ├── patientRoutes.js
    │   ├── snapshotRoutes.js
    │   └── notesRoutes.js
    ├── middleware/
    │   └── authMiddleware.js           # JWT verification
    ├── server.js                       # Express app setup
    ├── package.json
    └── README.md
```

---

## 🔑 KEY ALGORITHMS EXPLAINED

### 1. Prakriti Calculation Algorithm

**Input**: User answers to 10 questions (each with 3 options)

**Process**:
```typescript
// Example: User selects options that correspond to these weights:
Question 1: Option 0 → {vata: 3, pitta: 0, kapha: 0}
Question 2: Option 1 → {vata: 0, pitta: 3, kapha: 0}
Question 3: Option 2 → {vata: 0, pitta: 0, kapha: 3}
...and so on for all 10 questions

// Aggregate all scores
totalVata = 21 (sum of all vata values)
totalPitta = 15
totalKapha = 9

// Normalize to percentage
vataPercentage = (21 / 45) * 100 = 46.67% → rounds to 47%
pittaPercentage = (15 / 45) * 100 = 33.33% → rounds to 33%
kaphaPercentage = (9 / 45) * 100 = 20% → rounds to 20%

// Determine primary and secondary
Sort descending: [Vata: 47%, Pitta: 33%, Kapha: 20%]
Primary = Vata (highest)
Secondary = Pitta (if > 25%, else null)

// Confidence score
dominanceGap = 47 - 33 = 14
confidence = min(100, 50 + 14) = 64%
```

**Output**: Complete Prakriti object with primary, secondary, scores, and confidence

---

### 2. Seasonal Risk Calculation Algorithm

**Input**: Prakriti, Current Season, Optional Lifestyle Data

**Process for each Dosha** (Vata, Pitta, Kapha):

```typescript
riskScore = 0

// Factor 1: Prakriti Dominance (max +30)
if (prakriti.primary === dosha) {
  riskScore += 10  // Primary dosha always has base risk
}
if (prakriti.scores[dosha] > 40) {
  riskScore += 20  // High dosha percentage in constitution
}

// Factor 2: Seasonal Aggravation (max +35)
if (RITU_DATA[season].aggravatedDosha === dosha) {
  riskScore += 35  // Season naturally makes this dosha worse
  // Example: Vata is aggravated in Monsoon (Varsha)
}

// Factor 3: Seasonal Accumulation (max +15)
if (RITU_DATA[season].accumulatedDosha === dosha) {
  riskScore += 15  // Dosha builds up during this season
  // Example: Kapha accumulates in Spring (Vasanta)
}

// Factor 4: Lifestyle Modifiers (variable)
if (dosha === 'vata') {
  if (sleepHours < 7) riskScore += 10
  if (stressLevel === 'high') riskScore += 15
}
if (dosha === 'pitta') {
  if (stressLevel === 'high') riskScore += 10
  if (exerciseFrequency === 'intense') riskScore += 10
}
if (dosha === 'kapha') {
  if (exerciseFrequency === 'none' || 'light') riskScore += 15
  if (dietType === 'heavy') riskScore += 10
}

// Cap and categorize
riskScore = min(riskScore, 100)

if (riskScore >= 60) → level = 'HIGH' (Red)
else if (riskScore >= 35) → level = 'MEDIUM' (Yellow)
else → level = 'LOW' (Green)
```

**Output**: Risk assessment with score, level, factors, and explanation

---

### 3. Guidance Generation Algorithm

**Input**: Prakriti, Season, Risk Assessments

**Process**:
```typescript
1. Get high-risk doshas (those with MEDIUM or HIGH level)
2. For each high-risk dosha, generate:
   - Dosha-specific pacifying foods
   - Recommended herbs and oils
   - Lifestyle modifications
   - Exercise recommendations

3. For current season, generate:
   - Season-specific dietary guidelines
   - Seasonal routines
   - Preventive measures

4. Prioritize by:
   - Risk level (HIGH → ESSENTIAL, MEDIUM → RECOMMENDED)
   - Prakriti type (primary dosha gets priority)
   - Category (diet > exercise > herbs)

5. Return array of Guidance objects sorted by priority
```

**Output**: Array of personalized guidance cards

---

## 🌱 AYURVEDIC CONCEPTS USED

### Three Doshas (Biological Humors)

1. **VATA** (Air + Space)
   - Qualities: Light, dry, cold, mobile, quick
   - Location: Lower abdomen, colon, bones
   - Functions: Movement, circulation, nervous system
   - Imbalance signs: Anxiety, insomnia, digestive issues
   - Pacified by: Warmth, routine, grounding

2. **PITTA** (Fire + Water)
   - Qualities: Hot, sharp, penetrating, light, oily
   - Location: Small intestine, liver, stomach
   - Functions: Digestion, metabolism, intelligence
   - Imbalance signs: Anger, inflammation, acid reflux
   - Pacified by: Cooling, moderation, relaxation

3. **KAPHA** (Earth + Water)
   - Qualities: Heavy, cold, moist, dense, stable
   - Location: Chest, lungs, stomach
   - Functions: Structure, stability, immunity
   - Imbalance signs: Lethargy, weight gain, congestion
   - Pacified by: Stimulation, movement, drying

### Six Seasons (Ritu)

| Season | Months | Aggravated | Accumulated | Pacified |
|--------|--------|-----------|-------------|----------|
| Vasanta (Spring) | Mar-May | Kapha | Pitta | Vata |
| Grishma (Summer) | May-Jul | Pitta | Vata | Kapha |
| Varsha (Monsoon) | Jul-Sep | Vata | Pitta | Kapha |
| Sharad (Autumn) | Sep-Nov | Pitta | Vata | Kapha |
| Hemanta (Early Winter) | Nov-Jan | Vata | Kapha | Pitta |
| Shishira (Late Winter) | Jan-Mar | Vata | Kapha | Pitta |

---

## 📊 EXAMPLE SCENARIO

### User: Priya

**Input**: Takes assessment, answers 10 questions

**Question Examples**:
- Q1: Body frame → Selects "Thin, light" (Vata option)
- Q2: Skin type → Selects "Warm, oily" (Pitta option)
- Q3: Sleep pattern → Selects "Light, interrupted" (Vata option)
- ...and 7 more questions

**Calculation**:
```
Total Scores: Vata: 21pts, Pitta: 12pts, Kapha: 6pts
Normalized: Vata: 52%, Pitta: 30%, Kapha: 18%
Prakriti: Primary = Vata, Secondary = Pitta (>25%)
Confidence: 70% (dominance gap: 52-30 = 22)
```

**Current Context**:
- Today's date: January 31, 2026
- Current season: Shishira (Late Winter)
- RITU_DATA[Shishira]: aggravatedDosha = "vata"

**Risk Calculation for Vata**:
```
Base: Vata is primary dosha (+10)
       Vata score > 40% (+20)
Season: Shishira aggravates Vata (+35)
        Vata accumulates in Shishira (+15)
Lifestyle: Assuming high stress (+15)
Total: 10 + 20 + 35 + 15 + 15 = 95 → CAP at 100
Risk Level: HIGH (>60)
```

**Risk Calculation for Pitta**:
```
Base: Not primary, score 30% (no bonus)
Season: Shishira pacifies Pitta (-influence)
Lifestyle: Moderate activity
Total: 0 + 0 + 0 = 0
Risk Level: LOW
```

**Risk Calculation for Kapha**:
```
Base: Not primary, score 18% (no bonus)
Season: Kapha accumulates in Shishira (+15)
Lifestyle: No exercise
Total: 0 + 15 + 10 = 25
Risk Level: LOW/MEDIUM
```

**Generated Guidance**:

For **HIGH VATA RISK**:
- ESSENTIAL: Warm oils massage (grounding)
- ESSENTIAL: Warm, cooked foods
- ESSENTIAL: Early sleep (9 PM), consistent routine
- RECOMMENDED: Gentle yoga (Yin, restorative)
- RECOMMENDED: Herbal tea with ginger and sesame

For **Season** (Shishira):
- Stay warm and protected from wind
- Oil-based massage recommended
- Nourishing, heavy foods appropriate
- Early bedtime supports natural rhythms

**Dashboard Display**:
```
┌─────────────────────────────────────┐
│ Quick Stats                         │
├─────────────────────────────────────┤
│ Primary Prakriti: Vata (52%)        │
│ Current Season: Shishira (Winter)   │
│ Highest Risk: Vata (HIGH, 95)       │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Dosha Balance Visualization         │
├─────────────────────────────────────┤
│ 🟢 Vata:  52% [████░░░░] HIGH RISK  │
│ 🟢 Pitta: 30% [███░░░░░]            │
│ 🟢 Kapha: 18% [██░░░░░░]            │
└─────────────────────────────────────┘

Risk Factors for Vata:
✓ Vata-dominant constitution (52%)
✓ Shishira naturally aggravates Vata
✓ Vata accumulates in winter season
✓ High stress aggravates Vata

Personalized Guidance (5 cards):
1. 🛢️ Oil Massage Therapy (ESSENTIAL)
2. 🥘 Winter Warming Recipes (ESSENTIAL)
3. 🛌 Sleep Optimization Routine (ESSENTIAL)
4. 🧘 Gentle Yoga Practice (RECOMMENDED)
5. 🌿 Herbal Support (RECOMMENDED)
```

**Over Time**:
- Priya follows guidance for 2 months
- Symptoms improve by March (Vasanta begins)
- Takes assessment again → Vata more balanced
- New guidance for Spring season adjusts recommendations

---

## 🔍 SYSTEM OUTPUTS EXPLAINED

### 1. When User Completes Assessment

**Output JSON**:
```json
{
  "primary": "vata",
  "secondary": "pitta",
  "scores": {
    "vata": 52,
    "pitta": 30,
    "kapha": 18
  },
  "confidence": 70,
  "assessedAt": "2026-01-31T10:30:00Z"
}
```

**What it means**:
- User is primarily Vata-type
- Secondary tendency toward Pitta
- Vata dominates by 52%
- System is 70% confident in this assessment
- Assessed on Jan 31, 2026

### 2. Risk Assessments Output

**Array of 3 RiskAssessment objects**:

```json
[
  {
    "dosha": "vata",
    "level": "high",
    "score": 95,
    "factors": [
      "Vata-dominant constitution (52%)",
      "Shishira naturally aggravates Vata",
      "Vata accumulates in winter season"
    ],
    "explanation": "Vata risk is elevated because Shishira aggravates Vata..."
  },
  {
    "dosha": "pitta",
    "level": "low",
    "score": 12,
    "factors": [],
    "explanation": "Pitta levels appear stable..."
  },
  {
    "dosha": "kapha",
    "level": "medium",
    "score": 45,
    "factors": [
      "Kapha accumulates during Shishira"
    ],
    "explanation": "Moderate Kapha imbalance potential..."
  }
]
```

### 3. Guidance Output

**Array of Guidance objects**:

```json
[
  {
    "id": "diet-shishira",
    "category": "diet",
    "title": "Shishira (Winter) Dietary Guidelines",
    "description": "Favor warm, nourishing foods that support immunity...",
    "forDosha": ["vata"],
    "forRitu": ["shishira"],
    "priority": "essential",
    "icon": "🍽️"
  },
  {
    "id": "pacify-vata",
    "category": "diet",
    "title": "Vata Pacifying Foods",
    "description": "Warm cooked foods, healthy oils, grounding spices...",
    "forDosha": ["vata"],
    "forRitu": ["shishira"],
    "priority": "essential",
    "icon": "🥗"
  },
  // ... more guidance cards
]
```

---

## 🚀 RUNNING THE PROJECT

### Prerequisites
- Node.js 16+
- MongoDB running locally
- npm or yarn

### Startup Commands

**Terminal 1 - Frontend**:
```bash
cd c:\Users\lenovo\Downloads\ritu-twin-health-main2
npm install
npm run dev
# Runs on http://localhost:8080
```

**Terminal 2 - Backend**:
```bash
cd c:\Users\lenovo\Downloads\ritu-twin-health-main2\backend
npm install
npm run dev
# Runs on http://localhost:5000
```

### Access the Application
- Visit: `http://localhost:8080`
- Sign up or login
- Complete the assessment
- View your Digital Twin dashboard

---

## 📝 NOTES

- The system uses **rule-based logic** rather than machine learning
- All calculations are **transparent and explainable**
- Guidance is **evidence-based** from Ayurvedic texts
- The app is **not a medical diagnosis tool**
- Always consult healthcare professionals

---

**Project Created**: January 2026
**Technology**: React + TypeScript + Node.js + MongoDB
**Status**: Fully functional with frontend and backend running
