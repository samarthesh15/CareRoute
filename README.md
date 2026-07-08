# CareRoute Central

CareRoute Central is an offline-capable, real-time healthcare logistics command center. It optimizes medical stock-outs, bed counts, and doctor presence across Palghar District's rural healthcare network.

---

## 🚀 Key Modules & Capabilities

1. **Low-Connectivity Intake (WhatsApp Sim)**
   - Simulates offline-first telemetry reporting.
   - Remote workers submit inventory, attendance, and capacity numbers via interactive SMS/WhatsApp numerical menus, bypassing the need for stable internet connectivity.

2. **Predictive AI Stock Forecasting**
   - Applies Exponential Smoothing (SES) models on historical and active daily consumption rates.
   - Accurately forecasts "Days to Stockout" and flags system-wide imminent shortages with Low, Medium, or High confidence.

3. **Geospatial AI Redistribution**
   - Implements automated, proximity-aware inventory balance.
   - Utilizes Google Gemini to analyze distances, stock rates, and local needs, recommending target-optimized stock transfers accompanied by clear clinical justifications.

4. **Command Center Overview**
   - Real-time geospatial charts, key operational indicators, and bilingual toggle support (English / Hindi).

---

## 🛠️ Stack & Architecture

- **Frontend**: React (Vite, TypeScript, Tailwind CSS, Lucide Icons, Recharts)
- **Backend Server**: Express (TypeScript, bundled via esbuild)
- **Database & Auth**: Firebase Firestore & Firebase Auth
- **AI Core**: Google GenAI SDK (Gemini Flash)

---

## 📦 Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Duplicate `.env.example` to `.env` and configure your API credentials:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run Dev Server**:
   ```bash
   npm run dev
   ```

4. **Build & Start for Production**:
   ```bash
   npm run build
   npm run start
   ```
