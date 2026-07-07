import { GoogleGenAI } from '@google/genai';

const DICTIONARY: { [key: string]: string } = {
  // English to Hindi translations
  "Welcome to CareRoute Intake Bot! Please select an option to report for your facility:": "CareRoute इनटेक बॉट में आपका स्वागत है! कृपया अपनी सुविधा के लिए रिपोर्ट करने के लिए एक विकल्प चुनें:",
  "Reply:": "उत्तर दें:",
  "1️⃣ - Medicine Stock Level": "1️⃣ - दवा स्टॉक स्तर",
  "2️⃣ - Patient Footfall": "2️⃣ - मरीजों की संख्या",
  "3️⃣ - Bed Occupancy": "3️⃣ - बिस्तर की उपलब्धता",
  "4️⃣ - Doctor Attendance": "4️⃣ - डॉक्टर की उपस्थिति",
  "5️⃣ - Test Kit Availability": "5️⃣ - टेस्ट किट उपलब्धता",
  "🌐 Reply 'HINDI' for Hindi.": "🌐 अंग्रेजी के लिए 'ENGLISH' उत्तर दें।",
  "Please enter the medicine number you want to update:": "कृपया वह दवा संख्या दर्ज करें जिसे आप अपडेट करना चाहते हैं:",
  "Please enter current quantity for": "कृपया इसके लिए वर्तमान मात्रा दर्ज करें",
  "Invalid quantity. Please enter a positive number between 0 and 100000.": "अवैध मात्रा। कृपया 0 और 100000 के बीच एक सकारात्मक संख्या दर्ज करें।",
  "Thank you!": "धन्यवाद!",
  "quantity": "मात्रा",
  "updated successfully for": "इसके लिए सफलतापूर्वक अपडेट किया गया",
  "Please enter patient count for today (0 - 10000):": "कृपया आज के लिए मरीजों की संख्या दर्ज करें (0 - 10000):",
  "Invalid patient count. Please enter a number between 0 and 10000.": "अवैध मरीज संख्या। कृपया 0 और 10000 के बीच एक संख्या दर्ज करें।",
  "Please enter the total number of occupied beds:": "कृपया कब्जे वाले बिस्तरों की कुल संख्या दर्ज करें:",
  "Invalid bed occupancy. Must be a number between 0 and total facility beds:": "अवैध बिस्तर अधिभोग। 0 और कुल बिस्तरों के बीच होना चाहिए:",
  "Please select doctor number to report attendance:": "कृपया उपस्थिति रिपोर्ट करने के लिए डॉक्टर नंबर चुनें:",
  "Is the doctor present? Reply 1 for Present, 2 for Absent:": "क्या डॉक्टर उपस्थित हैं? उपस्थित के लिए 1, अनुपस्थित के लिए 2 उत्तर दें:",
  "Invalid selection.": "अवैध चयन।",
  "Doctor attendance updated.": "डॉक्टर की उपस्थिति अपडेट की गई।",
  "Please select test kit number to report:": "कृपया रिपोर्ट करने के लिए टेस्ट किट नंबर चुनें:",
  "Please enter quantity for test kit": "कृपया टेस्ट किट के लिए मात्रा दर्ज करें",
  "Pregnancy Test Kit": "गर्भावस्था परीक्षण किट",
  "Pregnancy Test Kits": "गर्भावस्था परीक्षण किट",
  "Medicine Stock Level": "दवा स्टॉक स्तर",
  "Patient Footfall": "मरीजों की संख्या",
  "Bed Occupancy": "बिस्तर की उपलब्धता",
  "Doctor Attendance": "डॉक्टर की उपस्थिति",
  "Test Kit Availability": "टेस्ट किट उपलब्धता",
  "Reply 'HINDI' for Hindi.": "हिंदी के लिए 'HINDI' उत्तर दें।",
  "Invalid selection. Reply 1 for Present, 2 for Absent:": "अवैध चयन। उपस्थित के लिए 1, अनुपस्थित के लिए 2 उत्तर दें:",
  "Thank you! Doctor attendance recorded.": "धन्यवाद! डॉक्टर की उपस्थिति रिकॉर्ड की गई।"
};

/**
 * High-fidelity translations with dynamic Gemini fallback
 */
export async function translateText(text: string, targetLang: 'en' | 'hi'): Promise<string> {
  if (targetLang === 'en') {
    // Already in English
    return text;
  }

  // Check Dictionary first
  if (DICTIONARY[text]) {
    return DICTIONARY[text];
  }

  // Partial search in dictionary
  for (const key of Object.keys(DICTIONARY)) {
    if (text.includes(key)) {
      return DICTIONARY[key];
    }
  }

  // Fallback to Gemini if API key is present
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Translate the following clinical or medical supply administrative text to Hindi. Respond ONLY with the raw translation. Do not add explanations or quotes.\nText: "${text}"`;
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt
      });
      return response.text?.trim() || text;
    } catch (err: any) {
      console.log(`[Translate] Gemini fallback offline/unavailable. Using source text: "${text}"`);
    }
  }

  return text; // Return original if everything fails
}
export { DICTIONARY };
