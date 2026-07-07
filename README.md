# CareRoute Central

CareRoute Central is a real-time command center optimizing medical supply chains, bed availability, and doctor attendance across Palghar District’s rural healthcare networks. 

---

## ⚡ Core Pillars

### 1. Low-Connectivity WhatsApp Intake
* **The Problem:** Remote clinics lack reliable internet access to update central inventories.
* **The Solution:** A simulated offline WhatsApp menu bot. Healthcare workers submit numerical forms via basic SMS/text protocols to instantaneously update active stocks, doctor presence, and vacant beds.

### 2. Predictive Stock Forecasting
* **Real-time Consumption Tracking:** Uses a mathematical exponential smoothing model to dynamically calculate daily consumption velocities.
* **Depletion Warnings:** Projects exact **Days to Stockout** with categorized confidence levels (**Low**, **Medium**, **High**) to warn coordinators up to 30 days in advance.

### 3. Geospatial AI Redistribution
* **Intelligent Balancing:** Connects surplus facilities with critically undersupplied clinics.
* **Gemini Reasoning:** A secure server-side Gemini decision-engine weighs logistical distances, stock depletion rates, and urgency to generate direct transfer recommendations with clear, plain-language administrative justifications.

---

## 🛠️ Tech Stack

* **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Recharts (dynamic visual analytics)
* **Backend:** Node.js, Express (with bundled production-ready CJS builds)
* **Database & Auth:** Firebase Firestore (live synchronization) & Firebase Authentication
* **AI Engine:** `@google/genai` (Server-side Gemini proxy integration)
* **Accessibility:** Built-in English & Hindi bilingual support, advanced inventory search, risk filtering, and semantic HTML structure.

---

## 🔒 Security Configuration
The database enforces strict **deny-by-default** security rules:
* Only authenticated personnel can view clinic statistics or file reports.
* Strict input validation restricts write capabilities to verified document paths and identifiers.
