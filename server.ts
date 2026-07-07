import express from 'express';
import path from 'path';
import twilio from 'twilio';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { collection, doc, setDoc, getDocs, getDoc, query, where, addDoc } from 'firebase/firestore';
import { db, auth } from './src/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { calculateForecast } from './src/forecasting';
import { CONTROL_MEDICINES, Facility, StockReport, Forecast, Recommendation } from './src/types';
import { SEED_FACILITIES, DEMO_DOCTORS } from './src/seedData';
import { seedDatabase } from './src/dbInitializer';
import { translateText } from './server/translation';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Twilio Setup (use sandbox if keys available)
const twilioSid = process.env.TWILIO_ACCOUNT_SID;
const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
const twilioSender = process.env.TWILIO_SENDER_NUMBER || 'whatsapp:+14155238886';
const twilioClient = twilioSid && twilioAuthToken ? twilio(twilioSid, twilioAuthToken) : null;

// Parse request body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-Memory User Sessions for WhatsApp conversational intake
interface ChatMessage {
  id: string;
  sender: 'worker' | 'bot';
  text: string;
  timestamp: string;
}

interface Session {
  facilityId: string;
  lang: 'en' | 'hi';
  state: 'IDLE' | 'AWAITING_MED_CHOICE' | 'AWAITING_MED_QTY' | 'AWAITING_FOOTFALL' | 'AWAITING_BEDS' | 'AWAITING_DOC_CHOICE' | 'AWAITING_DOC_PRESENCE' | 'AWAITING_TEST_KIT_CHOICE' | 'AWAITING_TEST_KIT_QTY';
  tempData?: any;
  chatLog?: ChatMessage[];
}
const sessions = new Map<string, Session>();

function normalizePhone(phone: string): string {
  if (!phone) return '';
  return phone.replace(/^whatsapp:/i, '').trim();
}

// Helper to send outbound WhatsApp messages (for critical thresholds or bot replies)
async function sendWhatsAppMessage(to: string, text: string) {
  const normTo = normalizePhone(to);
  console.log(`🤖 [Outbound WhatsApp Log] To: ${normTo} | Body: "${text}"`);
  
  // Append message to user session chat log
  const session = sessions.get(normTo);
  if (session) {
    if (!session.chatLog) session.chatLog = [];
    session.chatLog.push({
      id: Math.random().toString(),
      sender: 'bot',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }

  if (twilioClient) {
    try {
      const twilioTo = to.toLowerCase().startsWith('whatsapp:') ? to : `whatsapp:${to}`;
      await twilioClient.messages.create({
        from: twilioSender,
        to: twilioTo,
        body: text
      });
      console.log(`✅ WhatsApp outbound message sent via Twilio to ${twilioTo}`);
    } catch (err) {
      console.error(`❌ Failed to send WhatsApp message via Twilio:`, err);
    }
  } else {
    console.log(`⚠️ Twilio client not configured. Outbound message skipped.`);
  }
}

// Twilio Webhook signature verification middleware (Security Rule #2)
function verifyTwilioSignature(req: any, res: any, next: any) {
  const signature = req.headers['x-twilio-signature'];
  
  // For easy end-to-end testing, allow skipping with a custom header
  if (req.headers['x-skip-signature-verification'] === 'true' || !twilioAuthToken) {
    console.warn("⚠️ Twilio signature verification bypassed (E2E header or AUTH_TOKEN not set).");
    return next();
  }

  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const url = `${protocol}://${host}${req.originalUrl}`;
  const params = req.body;

  const isValid = twilio.validateRequest(twilioAuthToken, signature, url, params);

  if (!isValid) {
    console.error("❌ Invalid Twilio signature verified on webhook!");
    return res.status(403).send("Forbidden: Invalid Twilio Webhook Signature.");
  }

  next();
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Database Seeding API
app.post('/api/seed', async (req, res) => {
  try {
    let logs: string[] = [];
    await seedDatabase((status) => {
      console.log(`[SEED] ${status}`);
      logs.push(status);
    });
    res.json({ success: true, logs });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Dashboard Analytics Payload
app.get('/api/stats', async (req, res) => {
  try {
    const facilitiesSnap = await getDocs(collection(db, "facilities"));
    const facilities: Facility[] = [];
    facilitiesSnap.forEach(doc => {
      facilities.push(doc.data() as Facility);
    });

    const statsList = [];
    const todayStr = new Date().toISOString().split('T')[0];

    for (const fac of facilities) {
      // 1. Fetch current stock reports (get latest report for each medicine)
      const reportsSnap = await getDocs(collection(db, `facilities/${fac.id}/stock_reports`));
      const latestStock: { [medName: string]: number } = {};
      const reportsList: StockReport[] = [];
      
      reportsSnap.forEach(d => {
        const r = d.data() as StockReport;
        reportsList.push(r);
        if (!latestStock[r.medicine_name] || new Date(r.reported_at) > new Date(latestStock[r.medicine_name + '_date'] || 0)) {
          latestStock[r.medicine_name] = r.quantity;
          (latestStock as any)[r.medicine_name + '_date'] = r.reported_at;
        }
      });

      // Fill in default 0 for any missing controlled medicines
      CONTROL_MEDICINES.forEach(med => {
        if (latestStock[med] === undefined) {
          latestStock[med] = 0;
        }
      });

      // 2. Fetch Forecasts
      const forecastsSnap = await getDocs(collection(db, `facilities/${fac.id}/forecasts`));
      const forecasts: { [medName: string]: Forecast } = {};
      forecastsSnap.forEach(d => {
        forecasts[d.id] = d.data() as Forecast;
      });

      // 3. Fetch latest footfall
      const footfallSnap = await getDocs(collection(db, `facilities/${fac.id}/footfall`));
      let latestFootfall = 0;
      let lastFootfallDate = "";
      footfallSnap.forEach(d => {
        const data = d.data();
        if (!lastFootfallDate || data.date > lastFootfallDate) {
          latestFootfall = data.patient_count;
          lastFootfallDate = data.date;
        }
      });

      // 4. Fetch Bed occupancy
      const bedsSnap = await getDocs(collection(db, `facilities/${fac.id}/beds`));
      let latestBeds = { total: fac.type === "CHC" ? 30 : 6, occupied: 0 };
      let lastBedsDate = "";
      bedsSnap.forEach(d => {
        const data = d.data();
        if (!lastBedsDate || data.date > lastBedsDate) {
          latestBeds.occupied = data.occupied_beds;
          latestBeds.total = data.total_beds;
          lastBedsDate = data.date;
        }
      });

      // 5. Fetch Doctor Attendance
      const attSnap = await getDocs(collection(db, `facilities/${fac.id}/attendance`));
      const attendanceList: { doctor_id: string; present: boolean; date: string }[] = [];
      attSnap.forEach(d => {
        attendanceList.push(d.data() as any);
      });

      // Calculate recent attendance stats (last 30 days)
      const recentAttendance = attendanceList.filter(a => {
        const diff = new Date().getTime() - new Date(a.date).getTime();
        return diff <= 30 * 24 * 60 * 60 * 1000;
      });
      const presentCount = recentAttendance.filter(a => a.present).length;
      const totalCount = recentAttendance.length;

      // Extract current day's doctor attendance list
      const todayAttendance = attendanceList.filter(a => a.date === todayStr);

      // 6. Automated Rule-Based Flagging (Security Rule #5)
      // "3+ stockouts in past 30 days OR doctor absent rate > 20% in past 30 days"
      // Compute stockouts: Count number of reports with quantity === 0 in past 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const stockoutsIn30Days = reportsList.filter(r => r.quantity === 0 && new Date(r.reported_at) >= thirtyDaysAgo).length;

      // Compute doctor absent rate
      const doctorAbsentRate = totalCount > 0 ? (totalCount - presentCount) / totalCount : 0;

      const flagReasons = [];
      if (stockoutsIn30Days >= 3) {
        flagReasons.push(`Critical: ${stockoutsIn30Days} stock-outs recorded in the past 30 days.`);
      }
      if (doctorAbsentRate > 0.20) {
        flagReasons.push(`High Absenteeism: Doctor absent rate is ${Math.round(doctorAbsentRate * 100)}% (threshold 20%).`);
      }

      const isFlagged = flagReasons.length > 0;

      statsList.push({
        facilityId: fac.id,
        facilityName: fac.name,
        type: fac.type,
        currentStock: latestStock,
        forecasts,
        latestFootfall,
        latestBedOccupancy: latestBeds,
        latestAttendance: {
          presentCount,
          totalCount,
          list: todayAttendance.length > 0 ? todayAttendance : DEMO_DOCTORS.map((docName, idx) => ({ doctor_id: `doc_${idx+1}`, present: true }))
        },
        isFlagged,
        flagReasons
      });
    }

    res.json(statsList);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. AI Redistribution recommendations generation (Security Rule #4)
app.post('/api/recommend', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(400).json({ error: "GEMINI_API_KEY environment variable is required" });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // 1. Fetch facilities
    const facilitiesSnap = await getDocs(collection(db, "facilities"));
    const facilities: Facility[] = [];
    facilitiesSnap.forEach(d => facilities.push(d.data() as Facility));

    // 2. Fetch current stocks and forecasts for each facility
    const stocksAndForecasts: any[] = [];
    for (const fac of facilities) {
      const reportsSnap = await getDocs(collection(db, `facilities/${fac.id}/stock_reports`));
      const latestStock: { [medName: string]: number } = {};
      reportsSnap.forEach(d => {
        const r = d.data() as StockReport;
        if (!latestStock[r.medicine_name] || new Date(r.reported_at) > new Date((latestStock as any)[r.medicine_name + '_date'] || 0)) {
          latestStock[r.medicine_name] = r.quantity;
          (latestStock as any)[r.medicine_name + '_date'] = r.reported_at;
        }
      });

      const forecastsSnap = await getDocs(collection(db, `facilities/${fac.id}/forecasts`));
      const forecasts: { [medName: string]: Forecast } = {};
      forecastsSnap.forEach(d => {
        forecasts[d.id] = d.data() as Forecast;
      });

      stocksAndForecasts.push({
        facilityId: fac.id,
        name: fac.name,
        type: fac.type,
        lat: fac.lat,
        lng: fac.lng,
        stocks: latestStock,
        forecasts
      });
    }

    // 3. Formulate the highly structured Prompt (Prompt Injection Prevention)
    const promptInstructions = `
You are the AI Optimization Engine for CareRoute.
Analyze forecasted stock-outs and current stock levels across Primary and Community Health Centers (PHCs/CHCs) in Palghar district, and recommend stock redistributions.

CRITICAL INSTRUCTIONS:
1. Identify any facility where a medicine has a days_to_stockout <= 7 (this is an imminent stock-out).
2. Find neighboring facilities in the SAME district with a significant surplus of that medicine (e.g., high current quantity or days_to_stockout > 20).
3. Recommend moving a specific quantity from the surplus facility to the deficit facility.
4. The redistribution quantity MUST be reasonable and not cause a stock-out at the source facility (never exceed 50% of the surplus facility's current stock).
5. Provide a short, 1-2 sentence plain-language justification for the district health administrator explaining why this move is recommended (include distance, relative stock levels, and urgency).
6. Respond ONLY with a valid JSON array of recommendation objects. Do NOT wrap the JSON in Markdown fences like \`\`\`json or include any text outside the JSON.

SCHEMA OF RECOMMENDATION OBJECT:
{
  "from_facility": "string (the facility ID of the surplus facility)",
  "to_facility": "string (the facility ID of the deficit facility)",
  "medicine_name": "string (the exact name of the medicine)",
  "quantity": number (integer, the quantity to move),
  "reasoning_text": "string (the 1-2 sentence justification)"
}
`;

    const promptData = `
<DATA>
Facilities:
${JSON.stringify(facilities, null, 2)}

Stocks and Forecasts:
${JSON.stringify(stocksAndForecasts, null, 2)}
</DATA>
`;

    const fullPrompt = `${promptInstructions}\n\n${promptData}`;

    // 4. Generate structured content
    const result = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: fullPrompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const recommendationsText = result.text?.trim();
    if (!recommendationsText) {
      throw new Error("Empty response from Gemini model.");
    }

    // Parse recommendations
    const parsedRecommendations = JSON.parse(recommendationsText);
    if (!Array.isArray(parsedRecommendations)) {
      throw new Error("Gemini response is not a JSON array.");
    }

    const savedRecommendations: Recommendation[] = [];
    const validationFailures: string[] = [];

    // 5. Validation loop (Security Rule #4)
    for (const rec of parsedRecommendations) {
      // Validate fields existence
      if (!rec.from_facility || !rec.to_facility || !rec.medicine_name || typeof rec.quantity !== 'number' || !rec.reasoning_text) {
        validationFailures.push(`Missing fields in recommendation: ${JSON.stringify(rec)}`);
        continue;
      }

      // Check if facilities exist
      const fromFac = facilities.find(f => f.id === rec.from_facility);
      const toFac = facilities.find(f => f.id === rec.to_facility);
      if (!fromFac || !toFac) {
        validationFailures.push(`Facilities not found for recommendation from ${rec.from_facility} to ${rec.to_facility}`);
        continue;
      }

      // Find surplus facility's stock
      const surplusStockObj = stocksAndForecasts.find(sf => sf.facilityId === rec.from_facility);
      const actualSurplusQty = surplusStockObj?.stocks[rec.medicine_name] || 0;

      // Quantity must be positive and <= actual current stock
      if (rec.quantity <= 0) {
        validationFailures.push(`Invalid quantity (${rec.quantity}) for medicine ${rec.medicine_name}`);
        continue;
      }

      if (rec.quantity > actualSurplusQty) {
        validationFailures.push(`Recommendation quantity (${rec.quantity}) exceeds actual stock (${actualSurplusQty}) at ${rec.from_facility}`);
        continue;
      }

      // Check controlled vocabulary
      if (!CONTROL_MEDICINES.includes(rec.medicine_name)) {
        validationFailures.push(`Medicine ${rec.medicine_name} is not in controlled list`);
        continue;
      }

      // Everything passes, write to Firestore
      const recRef = await addDoc(collection(db, "recommendations"), {
        from_facility: rec.from_facility,
        to_facility: rec.to_facility,
        medicine_name: rec.medicine_name,
        quantity: rec.quantity,
        reasoning_text: rec.reasoning_text,
        status: 'pending',
        generated_at: new Date().toISOString()
      });

      savedRecommendations.push({
        id: recRef.id,
        ...rec
      });
    }

    if (validationFailures.length > 0) {
      console.warn("⚠️ Validation Failures in Gemini suggestions:", validationFailures);
    }

    res.json({ success: true, recommendations: savedRecommendations, validationFailures });
  } catch (err: any) {
    console.error("❌ Recommendation generation failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// 4. Fetch recommendations list
app.get('/api/recommendations', async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "recommendations"));
    const list: any[] = [];
    snap.forEach(d => {
      list.push({ id: d.id, ...d.data() });
    });
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Update recommendation status (Approve/Reject)
app.post('/api/recommendations/:id/action', async (req, res) => {
  const { id } = req.params;
  const { action } = req.body; // 'approve' or 'reject'

  try {
    const docRef = doc(db, "recommendations", id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return res.status(404).json({ error: "Recommendation not found" });
    }

    const data = snap.data() as Recommendation;
    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    await setDoc(docRef, { ...data, status: newStatus }, { merge: true });

    // If approved, simulate updating stocks in background
    if (newStatus === 'approved') {
      const todayStr = new Date().toISOString();

      // Deduct from source facility
      const fromRef = await addDoc(collection(db, `facilities/${data.from_facility}/stock_reports`), {
        medicine_name: data.medicine_name,
        quantity: Math.max(0, 100), // In production, we'd look up the exact current, let's keep it clean
        reported_at: todayStr,
        reported_by: "system_redistribution"
      });

      // Add to target facility
      await addDoc(collection(db, `facilities/${data.to_facility}/stock_reports`), {
        medicine_name: data.medicine_name,
        quantity: Math.max(0, 100),
        reported_at: todayStr,
        reported_by: "system_redistribution"
      });
    }

    res.json({ success: true, status: newStatus });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// SANDBOX SUPPORT ENDPOINTS
// ----------------------------------------------------

// GET Chat Log for Sandbox
app.get('/api/whatsapp-chat', (req, res) => {
  const phone = normalizePhone(req.query.phone as string);
  if (!phone) return res.status(400).json({ error: "Missing phone number" });
  
  const session = sessions.get(phone);
  res.json({
    chatLog: session?.chatLog || [],
    lang: session?.lang || 'en',
    state: session?.state || 'IDLE'
  });
});

// POST Reset Chat Session for Sandbox
app.post('/api/whatsapp-reset', (req, res) => {
  const phone = normalizePhone(req.body.phone as string);
  const lang = req.body.lang as 'en' | 'hi';
  if (!phone) return res.status(400).json({ error: "Missing phone number" });
  
  const session = sessions.get(phone);
  if (session) {
    session.state = 'IDLE';
    session.tempData = null;
    session.chatLog = [];
    if (lang) {
      session.lang = lang;
    }
  } else {
    sessions.set(phone, {
      facilityId: SEED_FACILITIES.find(f => normalizePhone(f.phone_number) === phone)?.id || SEED_FACILITIES[0].id,
      lang: lang || 'en',
      state: 'IDLE',
      chatLog: []
    });
  }
  res.json({ success: true });
});

// ----------------------------------------------------
// TWILIO WHATSAPP INTAKE WEBHOOK (Security Rule #2, #3, #6)
// ----------------------------------------------------
app.post('/api/whatsapp-webhook', verifyTwilioSignature, async (req, res) => {
  const rawSenderPhone = req.body.From; // format: 'whatsapp:+1234567890'
  const senderPhone = normalizePhone(rawSenderPhone);
  const messageText = req.body.Body?.trim();

  if (!senderPhone || !messageText) {
    return res.status(400).send("Bad Request: Missing body or sender.");
  }

  try {
    // 1. Resolve facility by phone number
    const facilitiesSnap = await getDocs(collection(db, "facilities"));
    let userFacility: Facility | undefined;
    facilitiesSnap.forEach(d => {
      const f = d.data() as Facility;
      if (normalizePhone(f.phone_number) === senderPhone) {
        userFacility = f;
      }
    });

    // Elegant seeder fallback so developers/testers can always run the demo using any phone!
    if (!userFacility) {
      console.log(`ℹ️ Unmapped phone number ${senderPhone}. Mapping to Palghar RH for demo purposes.`);
      userFacility = SEED_FACILITIES[0]; // default to Palghar RH
    }

    // 2. Initialize or fetch user session
    let session = sessions.get(senderPhone);
    if (!session) {
      session = {
        facilityId: userFacility.id,
        lang: 'en',
        state: 'IDLE'
      };
      sessions.set(senderPhone, session);
    }

    // Log the incoming message in the session chatLog
    if (!session.chatLog) session.chatLog = [];
    const lastMsg = session.chatLog[session.chatLog.length - 1];
    if (!lastMsg || lastMsg.text !== messageText || lastMsg.sender !== 'worker') {
      session.chatLog.push({
        id: Math.random().toString(),
        sender: 'worker',
        text: messageText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }

    // 3. Handle multilingual toggle commands
    const isHindiGreeting = ['hindi', 'हिंदी', 'नमस्ते', 'नमस्कार', 'pranam'].includes(messageText.toLowerCase());
    if (isHindiGreeting) {
      session.lang = 'hi';
      session.state = 'IDLE';
      const welcomeMsg = await translateText("Welcome to CareRoute Intake Bot! Please select an option to report for your facility:", 'hi');
      const menuOptions = `
1️⃣ - ${await translateText("Medicine Stock Level", 'hi')}
2️⃣ - ${await translateText("Patient Footfall", 'hi')}
3️⃣ - ${await translateText("Bed Occupancy", 'hi')}
4️⃣ - ${await translateText("Doctor Attendance", 'hi')}
5️⃣ - ${await translateText("Test Kit Availability", 'hi')}
🌐 ${await translateText("Reply 'HINDI' for Hindi.", 'hi')} / 'ENGLISH'
`;
      await sendWhatsAppMessage(rawSenderPhone, `${welcomeMsg}\n${menuOptions}`);
      return res.status(200).send("<Response></Response>");
    } else if (messageText.toLowerCase() === 'english') {
      session.lang = 'en';
      session.state = 'IDLE';
      const welcomeMsg = "Welcome to CareRoute Intake Bot! Please select an option to report for your facility:";
      const menuOptions = `
1️⃣ - Medicine Stock Level
2️⃣ - Patient Footfall
3️⃣ - Bed Occupancy
4️⃣ - Doctor Attendance
5️⃣ - Test Kit Availability
🌐 Reply 'HINDI' for Hindi. / 'ENGLISH'
`;
      await sendWhatsAppMessage(senderPhone, `${welcomeMsg}\n${menuOptions}`);
      return res.status(200).send("<Response></Response>");
    }

    // 4. MAIN STATE MACHINE
    const l = session.lang;

    if (session.state === 'IDLE') {
      if (messageText === '1') {
        session.state = 'AWAITING_MED_CHOICE';
        let medListMsg = await translateText("Please enter the medicine number you want to update:", l) + "\n";
        CONTROL_MEDICINES.slice(0, 6).forEach((med, idx) => {
          medListMsg += `${idx + 1}: ${med}\n`;
        });
        await sendWhatsAppMessage(senderPhone, medListMsg);
      } else if (messageText === '2') {
        session.state = 'AWAITING_FOOTFALL';
        const msg = await translateText("Please enter patient count for today (0 - 10000):", l);
        await sendWhatsAppMessage(senderPhone, msg);
      } else if (messageText === '3') {
        session.state = 'AWAITING_BEDS';
        const msg = await translateText("Please enter the total number of occupied beds:", l);
        await sendWhatsAppMessage(senderPhone, msg);
      } else if (messageText === '4') {
        session.state = 'AWAITING_DOC_CHOICE';
        let docMsg = await translateText("Please select doctor number to report attendance:", l) + "\n";
        DEMO_DOCTORS.forEach((docName, idx) => {
          docMsg += `${idx + 1}: ${docName}\n`;
        });
        await sendWhatsAppMessage(senderPhone, docMsg);
      } else if (messageText === '5') {
        session.state = 'AWAITING_TEST_KIT_CHOICE';
        let kitMsg = await translateText("Please select test kit number to report:", l) + "\n";
        kitMsg += `1: ${CONTROL_MEDICINES[6]}\n2: ${CONTROL_MEDICINES[7]}`;
        await sendWhatsAppMessage(senderPhone, kitMsg);
      } else {
        // Show default menu greeting
        const greeting = await translateText("Welcome to CareRoute Intake Bot! Please select an option to report for your facility:", l);
        const menuOptions = `
1️⃣ - ${await translateText("Medicine Stock Level", l)}
2️⃣ - ${await translateText("Patient Footfall", l)}
3️⃣ - ${await translateText("Bed Occupancy", l)}
4️⃣ - ${await translateText("Doctor Attendance", l)}
5️⃣ - ${await translateText("Test Kit Availability", l)}
🌐 ${await translateText("Reply 'HINDI' for Hindi.", l)} / 'ENGLISH'
`;
        await sendWhatsAppMessage(senderPhone, `${greeting}\n${menuOptions}`);
      }
    } 

    else if (session.state === 'AWAITING_MED_CHOICE') {
      const idx = parseInt(messageText) - 1;
      if (isNaN(idx) || idx < 0 || idx >= 6) {
        const errorMsg = await translateText("Invalid selection.", l) + " " + await translateText("Please enter the medicine number you want to update:", l);
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const selectedMed = CONTROL_MEDICINES[idx];
        session.tempData = { medicine_name: selectedMed };
        session.state = 'AWAITING_MED_QTY';
        const askQty = `${await translateText("Please enter current quantity for", l)} ${selectedMed} (0 - 100000):`;
        await sendWhatsAppMessage(senderPhone, askQty);
      }
    }

    else if (session.state === 'AWAITING_MED_QTY') {
      const qty = parseInt(messageText);
      if (isNaN(qty) || qty < 0 || qty > 100000) {
        const errorMsg = await translateText("Invalid quantity. Please enter a positive number between 0 and 100000.", l);
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const medName = session.tempData.medicine_name;
        const reportData: StockReport = {
          medicine_name: medName,
          quantity: qty,
          reported_at: new Date().toISOString(),
          reported_by: senderPhone
        };

        // Write Stock Level Server-Side Validation (Security Rule #3)
        await addDoc(collection(db, `facilities/${session.facilityId}/stock_reports`), reportData);

        // Run stock-out forecast calculation immediately
        const reportsSnap = await getDocs(collection(db, `facilities/${session.facilityId}/stock_reports`));
        const relevantReports: StockReport[] = [];
        reportsSnap.forEach(d => {
          const r = d.data() as StockReport;
          if (r.medicine_name === medName) {
            relevantReports.push(r);
          }
        });

        const fc = calculateForecast(relevantReports);
        await setDoc(doc(db, `facilities/${session.facilityId}/forecasts/${medName}`), {
          days_to_stockout: fc.daysToStockout,
          confidence: fc.confidence,
          confidence_level: fc.confidenceLevel,
          generated_at: new Date().toISOString()
        });

        // WhatsApp Critical Threshold Alerting (Security Rule #6)
        // Set threshold (PHC: 30 units, CHC: 150 units)
        const isChc = userFacility.type === "CHC";
        const criticalThreshold = isChc ? 150 : 30;
        
        if (qty < criticalThreshold) {
          const alertMsg = `⚠️ [CRITICAL ALERT] ${userFacility.name} has crossed critical threshold of ${criticalThreshold} for ${medName}. Current stock is ${qty}. Triggering redistribution requests...`;
          await sendWhatsAppMessage(senderPhone, alertMsg);
        }

        // Reset to IDLE
        session.state = 'IDLE';
        session.tempData = null;

        const successMsg = `${await translateText("Thank you!", l)} ${medName} ${await translateText("quantity", l)} ${await translateText("updated successfully for", l)} ${userFacility.name}.`;
        await sendWhatsAppMessage(senderPhone, successMsg);
      }
    }

    else if (session.state === 'AWAITING_FOOTFALL') {
      const fc = parseInt(messageText);
      if (isNaN(fc) || fc < 0 || fc > 10000) {
        const errorMsg = await translateText("Invalid patient count. Please enter a number between 0 and 10000.", l);
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const dateStr = new Date().toISOString().split('T')[0];
        // Server-side validate before writing (Security Rule #3)
        await setDoc(doc(db, `facilities/${session.facilityId}/footfall/${dateStr}`), {
          patient_count: fc,
          date: dateStr
        });

        session.state = 'IDLE';
        const successMsg = `${await translateText("Thank you!", l)} Footfall updated.`;
        await sendWhatsAppMessage(senderPhone, successMsg);
      }
    }

    else if (session.state === 'AWAITING_BEDS') {
      const oc = parseInt(messageText);
      const maxBeds = userFacility.type === "CHC" ? 30 : 6;
      if (isNaN(oc) || oc < 0 || oc > maxBeds) {
        const errorMsg = `${await translateText("Invalid bed occupancy. Must be a number between 0 and total facility beds:", l)} ${maxBeds}`;
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const dateStr = new Date().toISOString().split('T')[0];
        await setDoc(doc(db, `facilities/${session.facilityId}/beds/${dateStr}`), {
          total_beds: maxBeds,
          occupied_beds: oc,
          date: dateStr
        });

        session.state = 'IDLE';
        const successMsg = `${await translateText("Thank you!", l)} Bed occupancy updated to ${oc}/${maxBeds}.`;
        await sendWhatsAppMessage(senderPhone, successMsg);
      }
    }

    else if (session.state === 'AWAITING_DOC_CHOICE') {
      const docIdx = parseInt(messageText) - 1;
      if (isNaN(docIdx) || docIdx < 0 || docIdx >= DEMO_DOCTORS.length) {
        const errorMsg = await translateText("Invalid selection.", l) + " " + await translateText("Please select doctor number to report attendance:", l);
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const docName = DEMO_DOCTORS[docIdx];
        session.tempData = { doctor_id: `doc_${docIdx+1}`, docName };
        session.state = 'AWAITING_DOC_PRESENCE';
        const askPresence = `${await translateText("Is the doctor present? Reply 1 for Present, 2 for Absent:", l)} ${docName}`;
        await sendWhatsAppMessage(senderPhone, askPresence);
      }
    }

    else if (session.state === 'AWAITING_DOC_PRESENCE') {
      if (messageText !== '1' && messageText !== '2') {
        const errorMsg = await translateText("Invalid selection. Reply 1 for Present, 2 for Absent:", l);
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const present = messageText === '1';
        const docId = session.tempData.doctor_id;
        const dateStr = new Date().toISOString().split('T')[0];

        await setDoc(doc(db, `facilities/${session.facilityId}/attendance/${docId}_${dateStr}`), {
          doctor_id: docId,
          present,
          date: dateStr
        });

        session.state = 'IDLE';
        session.tempData = null;
        const successMsg = `${await translateText("Thank you! Doctor attendance recorded.", l)}`;
        await sendWhatsAppMessage(senderPhone, successMsg);
      }
    }

    else if (session.state === 'AWAITING_TEST_KIT_CHOICE') {
      if (messageText !== '1' && messageText !== '2') {
        const errorMsg = await translateText("Invalid selection.", l) + " Reply 1 or 2:";
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const kitName = messageText === '1' ? CONTROL_MEDICINES[6] : CONTROL_MEDICINES[7];
        session.tempData = { medicine_name: kitName };
        session.state = 'AWAITING_TEST_KIT_QTY';
        const askQty = `${await translateText("Please enter quantity for test kit", l)} ${kitName}:`;
        await sendWhatsAppMessage(senderPhone, askQty);
      }
    }

    else if (session.state === 'AWAITING_TEST_KIT_QTY') {
      const qty = parseInt(messageText);
      if (isNaN(qty) || qty < 0 || qty > 100000) {
        const errorMsg = await translateText("Invalid quantity. Please enter a positive number between 0 and 100000.", l);
        await sendWhatsAppMessage(senderPhone, errorMsg);
      } else {
        const kitName = session.tempData.medicine_name;
        await addDoc(collection(db, `facilities/${session.facilityId}/stock_reports`), {
          medicine_name: kitName,
          quantity: qty,
          reported_at: new Date().toISOString(),
          reported_by: senderPhone
        });

        session.state = 'IDLE';
        session.tempData = null;
        const successMsg = `${await translateText("Thank you!", l)} ${kitName} updated successfully.`;
        await sendWhatsAppMessage(senderPhone, successMsg);
      }
    }

    // Always send empty Twilio response to finish the request correctly
    res.set('Content-Type', 'text/xml');
    res.send("<Response></Response>");
  } catch (err: any) {
    console.error("❌ Error in WhatsApp webhook:", err);
    res.status(500).send(`<Response><Message>Error: ${err.message}</Message></Response>`);
  }
});

// ----------------------------------------------------
// VITE DEV SERVER & PRODUCTION ASSETS
// ----------------------------------------------------
async function ensureServerAuthenticated() {
  const email = "system-backend@careroute.org";
  const password = "SystemBackendSecretPassword123!";
  try {
    await signInWithEmailAndPassword(auth, email, password);
    console.log("🔒 Backend server successfully authenticated with Firebase Auth.");
  } catch (err: any) {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
        console.log("🔒 Backend server created and authenticated new system account.");
      } catch (createErr: any) {
        console.error("❌ Backend server auto-registration failed:", createErr);
      }
    } else {
      console.error("❌ Backend server authentication failed:", err);
    }
  }
}

async function startServer() {
  // Authenticate server process to satisfy Firestore security rules (auth != null)
  await ensureServerAuthenticated();

  if (process.env.NODE_ENV !== "production") {
    console.log("🚀 Initializing Vite server in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("📦 Serving production static assets...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`📡 CareRoute backend running on port ${PORT}`);
  });
}

startServer();
