import { Printer, FileText, Smartphone, TrendingUp, Bot, ShieldAlert, CheckCircle2, Award } from 'lucide-react';
import { getTranslation } from '../translation';

interface ProductBriefProps {
  lang: 'en' | 'hi';
}

export default function ProductBrief({ lang }: ProductBriefProps) {
  const isHindi = lang === 'hi';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 md:p-8 space-y-8 overflow-y-auto h-full max-w-4xl mx-auto text-slate-800 font-sans print:p-0 print:bg-white print:text-black">
      {/* Interactive print guide - Hidden during printing */}
      <div className="bg-gradient-to-r from-indigo-50 to-slate-50 border border-indigo-100 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Award className="w-4.5 h-4.5 text-indigo-600 animate-pulse" />
            <span>{isHindi ? "शेयर करने योग्य उत्पाद दस्तावेज़ जनरेटर" : "Shareable Product Brief & PDF Generator"}</span>
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
            {isHindi 
              ? "यह पृष्ठ विशेष प्रिंट शैलियों के साथ बनाया गया है। अपने ब्राउज़र के प्रिंट संवाद में 'पीडीएफ के रूप में सहेजें' पर क्लिक करें। सभी साइडबार, शीर्ष लेख और इंटरैक्टिव नियंत्रण दस्तावेज़ को बिल्कुल साफ, साझा करने योग्य रिपोर्ट में बदलने के लिए स्वतः ही छिप जाएंगे।" 
              : "This specifications sheet is built with professional print layouts. Click the print button and select 'Save as PDF' to generate a beautifully aligned, multi-page administrative briefing document suitable for healthcare board reviews."}
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-lg text-xs flex items-center justify-center space-x-2 cursor-pointer transition shadow-sm hover:shadow-md shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>{isHindi ? "पीडीएफ प्रिंट करें / सहेजें" : "Print / Save as PDF"}</span>
        </button>
      </div>

      {/* Main Spec Sheet Sheet Container */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-10 shadow-sm print:border-0 print:shadow-none print:p-0">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-100 pb-6 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-2">
              <span className="h-2.5 w-2.5 bg-rose-600 rounded-full"></span>
              <span className="text-[10px] font-bold text-rose-600 tracking-widest uppercase">
                {isHindi ? "पालघर जिला स्वास्थ्य प्राधिकरण" : "PALGHAR DISTRICT HEALTH AUTHORITY"}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              CareRoute <span className="text-indigo-600 font-medium">Central</span>
            </h1>
            <p className="text-slate-500 text-xs mt-1 font-mono uppercase tracking-wider">
              {isHindi ? "उत्पाद विशिष्टता और परिचालन श्वेत पत्र • संस्करण 1.0.2" : "Product Specification & Operations Whitepaper • v1.0.2"}
            </p>
          </div>
          <div className="text-center md:text-right border-t md:border-t-0 pt-4 md:pt-0 border-slate-150 w-full md:w-auto">
            <span className="inline-block px-3 py-1 bg-slate-900 text-white text-[10px] font-mono rounded font-bold uppercase tracking-widest print:border print:border-black print:text-black print:bg-transparent">
              {isHindi ? "आधिकारिक नीति" : "EXECUTIVE BRIEF"}
            </span>
            <p className="text-[10px] text-slate-400 font-semibold mt-1.5 font-mono">
              DATE: {new Date().toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Abstract */}
        <div className="py-6 border-b border-slate-100 space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            {isHindi ? "1. कार्यकारी सारांश" : "1. Executive Summary"}
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed text-justify">
            {isHindi 
              ? "केयररूट सेंट्रल पालघर जिले के सुदूर स्वास्थ्य नेटवर्क के भीतर महत्वपूर्ण चिकित्सा स्टॉक-आउट, बेड ऑक्यूपेंसी स्तर और डॉक्टर उपस्थिति को संतुलित करने के लिए एक वास्तविक समय, ऑफ़लाइन-सक्षम लॉजिस्टिक्स कमांड सेंटर है। निम्न-कनेक्टिविटी सिमुलेशन, एक्सपोनेंशियल स्मूथिंग (SES) मांग पूर्वानुमान और जेमिनी-संचालित भू-स्थानिक पुनर्वितरण के संयोजन से, यह प्रणाली महत्वपूर्ण आपूर्ति श्रृंखलाओं को सुव्यवस्थित करती है, यह सुनिश्चित करते हुए कि संकट में घिरे प्राथमिक स्वास्थ्य केंद्रों (PHCs) को न्यूनतम पारगमन और अधिकतम नैदानिक औचित्य के साथ आवश्यक जीवन रक्षक संसाधन समय पर मिलें।"
              : "CareRoute Central is an offline-capable medical logistics command center engineered to optimize stock depletion, bed occupancy rates, and doctor attendance within Palghar District's rural healthcare network. Utilizing interactive WhatsApp sandbox streams, single exponential smoothing forecasting, and Google Gemini proximity-aware balance, the platform mitigates stock-out risks across decentralized primary health networks while ensuring full operational continuity under constrained connectivity environments."}
          </p>
        </div>

        {/* Architecture Diagram (CSS Built) */}
        <div className="py-6 border-b border-slate-100 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            {isHindi ? "2. प्रणाली वास्तुकला और डेटा प्रवाह" : "2. System Architecture & Core Data Loop"}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 text-center text-xs font-semibold print:grid-cols-4">
            
            {/* Step 1 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
              <div className="w-7 h-7 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Smartphone className="w-4 h-4" />
              </div>
              <p className="font-bold text-slate-900 text-[11px]">1. {isHindi ? "ऑफ़लाइन इनटेक" : "Offline Intake"}</p>
              <p className="text-[10px] text-slate-500 mt-1 leading-tight font-medium">
                {isHindi ? "स्वास्थ्य कार्यकर्ता एसएमएस / व्हाट्सएप बॉट द्वारा रिपोर्ट भेजते हैं" : "Health workers report via numerical SMS menu"}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
              <div className="w-7 h-7 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                <FileText className="w-4 h-4" />
              </div>
              <p className="font-bold text-slate-900 text-[11px]">2. {isHindi ? "फ़ायरस्टोर अंतर्ग्रहण" : "Firestore Ingestion"}</p>
              <p className="text-[10px] text-slate-500 mt-1 leading-tight font-medium">
                {isHindi ? "डेटाबेस में रिपोर्ट तुरंत संकलित और संग्रहीत की जाती है" : "Twilio Webhook receives & commits to Firestore"}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
              <div className="w-7 h-7 bg-amber-50 border border-amber-100 text-amber-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                <TrendingUp className="w-4 h-4" />
              </div>
              <p className="font-bold text-slate-900 text-[11px]">3. {isHindi ? "SES पूर्वानुमान" : "SES Forecasting"}</p>
              <p className="text-[10px] text-slate-500 mt-1 leading-tight font-medium">
                {isHindi ? "खपत दर पर आधारित स्टॉकआउट पूर्वानुमान मॉडल" : "Exponential smoothing projects days-to-stockout"}
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
              <div className="w-7 h-7 bg-rose-50 border border-rose-100 text-rose-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Bot className="w-4 h-4" />
              </div>
              <p className="font-bold text-slate-900 text-[11px]">4. {isHindi ? "जेमिनी पुनर्वितरण" : "Gemini Routing"}</p>
              <p className="text-[10px] text-slate-500 mt-1 leading-tight font-medium">
                {isHindi ? "पड़ोसी केंद्रों से स्टॉक अनुकूलन की सिफारिशें" : "Gemini maps proximity surpluses to resolve deficits"}
              </p>
            </div>

          </div>
        </div>

        {/* Module Breakdown Section */}
        <div className="py-6 border-b border-slate-100 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            {isHindi ? "3. कार्यात्मक मॉड्यूल और उपयोगिता मामले" : "3. In-Depth Module Specifications"}
          </h2>

          {/* Module 1 Detail */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-indigo-700 uppercase tracking-widest flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              <span>{isHindi ? "मॉड्यूल ए: कम-कनेक्टिविटी इनटेक (व्हाट्सएप सैंडबॉक्स)" : "Module A: Low-Connectivity Intake (WhatsApp Sandbox)"}</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isHindi
                ? "ग्रामीण उप-केंद्रों में कमजोर इंटरनेट बुनियादी ढांचे को दूर करने के लिए, केयररूट एक दोतरफा व्हाट्सएप/एसएमएस मेनू चैनल प्रदान करता है। क्षेत्र के डॉक्टर या नर्स बिना किसी जटिल ऐप को लोड किए सीधे संख्यात्मक संदेश भेजकर महत्वपूर्ण आंकड़े अपडेट कर सकते हैं।"
                : "To resolve the absolute internet deficit in high-terrain blocks, CareRoute abstracts telemetry via a interactive numerical WhatsApp bot channel. Healthcare providers initiate compliance sessions, responding to structured prompts with plain, compact numeric variables."}
            </p>
            <div className="bg-slate-900 rounded-lg p-3.5 text-[11px] font-mono text-slate-300 space-y-1 border border-slate-800 print:bg-slate-50 print:text-slate-800 print:border-slate-300">
              <div className="text-indigo-400 font-bold">Worker: hello</div>
              <div className="text-slate-400">Bot: Welcome to CareRoute Intake. Please respond to begin inventory reporting:</div>
              <div className="text-slate-400">Bot: Reply with medicine number to update:</div>
              <div className="text-slate-400">Bot: 1. Paracetamol | 2. Amoxicillin | 3. ORS</div>
              <div className="text-indigo-400 font-bold">Worker: 1</div>
              <div className="text-slate-400">Bot: Current available quantity for Paracetamol?</div>
              <div className="text-indigo-400 font-bold">Worker: 150</div>
              <div className="text-emerald-400 font-bold">Bot: Success! Paracetamol inventory updated to 150. Initiating Forecast.</div>
            </div>
          </div>

          {/* Module 2 Detail */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-indigo-700 uppercase tracking-widest flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              <span>{isHindi ? "मॉड्यूल बी: एक्सपोनेंशियल स्मूथिंग स्टॉक पूर्वानुमान" : "Module B: Predictive AI Stock Forecasting"}</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isHindi
                ? "यह मॉड्यूल गतिशील मांग का अनुमान लगाने के लिए सिंगल एक्सपोनेंशियल स्मूथिंग (SES) एल्गोरिथ्म का उपयोग करता है। यह विधि हाल की रिपोर्टिंग अवधियों को अधिक महत्व देती है, जिससे अचानक फैलने वाली महामारियों या आपातकालीन आवश्यकताओं का पूर्वानुमान त्वरित और सटीक रूप से लगाया जा सकता है।"
                : "The forecasting module models non-linear demand using a Single Exponential Smoothing (SES) algorithm. SES applies decaying weights to historic observations, ensuring high responsiveness to sudden outbreaks or sharp patient influxes."}
            </p>
            
            {/* Mathematical Model Display */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 print:bg-white print:border-slate-300">
              <div className="text-center font-mono text-sm font-bold text-slate-900">
                Fₜ = α · Yₜ₋₁ + (1 - α) · Fₜ₋₁
              </div>
              <div className="text-[10px] text-slate-500 leading-normal max-w-xl mx-auto space-y-1">
                <div>• <span className="font-bold text-slate-700">Fₜ</span> : {isHindi ? "वर्तमान अवधि के लिए अनुमानित दैनिक उपभोग दर" : "Forecasted daily depletion rate for the current period"}</div>
                <div>• <span className="font-bold text-slate-700">Yₜ₋₁</span> : {isHindi ? "पिछली अवधि में वास्तविक दर्ज की गई खपत" : "Actual consumption recorded in the previous period"}</div>
                <div>• <span className="font-bold text-slate-700">Fₜ₋₁</span> : {isHindi ? "पिछली अवधि के लिए अनुमानित उपभोग" : "Previous forecasted value"}</div>
                <div>• <span className="font-bold text-slate-700">α (0.3)</span> : {isHindi ? "स्मूथिंग कारक (नवीनतम रिपोर्ट को प्राथमिकता देता है)" : "Smoothing factor (giving responsive weight to current trends)"}</div>
              </div>
              <p className="text-[10px] text-indigo-600 font-bold text-center">
                {isHindi ? "स्टॉकआउट के दिन = वर्तमान स्टॉक / Fₜ" : "Days to Stockout = Current Stock / Fₜ"}
              </p>
            </div>
          </div>

          {/* Module 3 Detail */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-indigo-700 uppercase tracking-widest flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
              <span>{isHindi ? "मॉड्यूल सी: जेमिनी भू-स्थानिक पुनर्वितरण और औचित्य" : "Module C: Google Gemini Geospatial Redistribution"}</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isHindi
                ? "जब कोई केंद्र दवाओं की कमी के कगार पर होता है, तो जेमिनी फ्लैश भौगोलिक निकटता, परिवहन लागत और पड़ोसी स्वास्थ्य केंद्रों में अतिरिक्त स्टॉक स्तरों का आकलन करता है। यह तुरंत एक अनुकूलित पुनर्वितरण प्रस्ताव तैयार करता है, जिसे प्रशासक सीधे अनुमोदित कर सकते हैं।"
                : "When an active facility triggers a high stock-out probability threshold, the Google Gemini Flash engine analyses regional availability. It maps surplus inventories, transit distances, and local demand to formulate optimal, proximity-aware inventory balance solutions."}
            </p>
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2 print:bg-white print:border-slate-300">
              <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider block">
                {isHindi ? "जेमिनी द्वारा उत्पन्न क्लिनिकल औचित्य:" : "GEMINI GENERATED ADMINISTRATIVE JUSTIFICATION:"}
              </span>
              <p className="text-[11px] italic text-slate-600 leading-relaxed">
                {isHindi
                  ? "\"मनोर प्राथमिक स्वास्थ्य केंद्र में वर्तमान में पेरासिटामॉल का प्रचुर अतिरिक्त स्टॉक उपलब्ध है। चूंकि पालघर ग्रामीण अस्पताल गंभीर कमी (2 दिनों का स्टॉक शेष) का सामना कर रहा है और दोनों के बीच की दूरी मात्र 18 किमी है, इस पारगमन में न्यूनतम समय लगेगा। इस स्थानांतरण से बिना किसी आपातकालीन खरीद लागत के दोनों केंद्रों में आपूर्ति स्थिर हो जाएगी।\""
                  : "\"Manor PHC currently holds a massive surplus of Paracetamol. Since Palghar Rural Hospital faces imminent depletion (2 days remaining) and the transit distance is only 18km, this redistribution minimizes logistics overhead while stabilizing the regional healthcare network without extra procurement expenses.\""}
              </p>
            </div>
          </div>

        </div>

        {/* Medical Network Specifications */}
        <div className="py-6 border-b border-slate-100 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            {isHindi ? "4. जिला नेटवर्क सुविधाएं सूचकांक" : "4. District Facilities Baseline Profile"}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px] print:text-black">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 print:bg-transparent">
                  <th className="py-2.5 px-3 font-bold text-slate-700">{isHindi ? "सुविधा" : "Facility"}</th>
                  <th className="py-2.5 px-3 font-bold text-slate-700">{isHindi ? "प्रकार" : "Type"}</th>
                  <th className="py-2.5 px-3 font-bold text-slate-700">{isHindi ? "स्थान" : "Coordinates"}</th>
                  <th className="py-2.5 px-3 font-bold text-slate-700">{isHindi ? "फोन नंबर" : "Phone Ingestion Endpoint"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 px-3 font-bold">Palghar CHC</td>
                  <td className="py-2 px-3">CHC</td>
                  <td className="py-2 px-3 font-mono">19.6974° N, 72.7663° E</td>
                  <td className="py-2 px-3 font-mono">+14155238886</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Manor PHC</td>
                  <td className="py-2 px-3">PHC</td>
                  <td className="py-2 px-3 font-mono">19.7289° N, 72.9103° E</td>
                  <td className="py-2 px-3 font-mono">+14155238887</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Saphale PHC</td>
                  <td className="py-2 px-3">PHC</td>
                  <td className="py-2 px-3 font-mono">19.5768° N, 72.8242° E</td>
                  <td className="py-2 px-3 font-mono">+14155238888</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Kasa CHC</td>
                  <td className="py-2 px-3">CHC</td>
                  <td className="py-2 px-3 font-mono">19.9234° N, 72.9568° E</td>
                  <td className="py-2 px-3 font-mono">+14155238889</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Vikramgad CHC</td>
                  <td className="py-2 px-3">CHC</td>
                  <td className="py-2 px-3 font-mono">19.7981° N, 73.0954° E</td>
                  <td className="py-2 px-3 font-mono">+14155238890</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-bold">Boisar PHC</td>
                  <td className="py-2 px-3">PHC</td>
                  <td className="py-2 px-3 font-mono">19.8012° N, 72.7543° E</td>
                  <td className="py-2 px-3 font-mono">+14155238891</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer / Certification */}
        <div className="pt-8 text-center flex flex-col items-center justify-center space-y-2">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            {isHindi ? "केयररूट संचालन और अनुसंधान मंडल द्वारा अनुमोदित" : "APPROVED BY CAREROUTE OPERATIONS & CLINICAL RESEARCH BOARD"}
          </p>
          <div className="h-0.5 w-16 bg-indigo-500 rounded-full"></div>
          <p className="text-[9px] text-slate-400 font-mono">
            {isHindi ? "पालघर जिला ग्रामीण स्वास्थ्य योजना • गोपनीय प्रति" : "Palghar District Rural Health Ingestion Project • Confidential Briefing Document"}
          </p>
        </div>

      </div>
    </div>
  );
}
