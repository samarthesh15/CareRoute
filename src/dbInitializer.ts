import { collection, doc, writeBatch, getDocs, query } from 'firebase/firestore';
import { db } from './firebase';
import { SEED_FACILITIES, DEMO_DOCTORS } from './seedData';
import { CONTROL_MEDICINES } from './types';
import { calculateForecast } from './forecasting';

export async function clearCollection(collectionName: string) {
  const q = query(collection(db, collectionName));
  const snapshot = await getDocs(q);
  const batch = writeBatch(db);
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();
}

export async function seedDatabase(progressCallback: (status: string) => void) {
  try {
    progressCallback("Starting database clear-up...");

    // 1. Clear facilities and recommendations
    // Note: subcollections need to be deleted manually if we want a clean slate
    const facilitiesSnapshot = await getDocs(collection(db, "facilities"));
    progressCallback(`Clearing subcollections for ${facilitiesSnapshot.size} existing facilities...`);
    
    for (const facDoc of facilitiesSnapshot.docs) {
      const subcollections = ["stock_reports", "footfall", "attendance", "beds", "forecasts"];
      for (const sub of subcollections) {
        const subSnap = await getDocs(collection(db, `facilities/${facDoc.id}/${sub}`));
        const subBatch = writeBatch(db);
        subSnap.docs.forEach((d) => subBatch.delete(d.ref));
        await subBatch.commit();
      }
      const deleteBatch = writeBatch(db);
      deleteBatch.delete(facDoc.ref);
      await deleteBatch.commit();
    }

    await clearCollection("recommendations");
    progressCallback("Database cleared successfully. Starting seed...");

    const today = new Date();
    const batch = writeBatch(db);

    // 2. Add facilities
    for (const fac of SEED_FACILITIES) {
      const facRef = doc(db, "facilities", fac.id);
      batch.set(facRef, fac);
    }
    await batch.commit();
    progressCallback("Facilities seeded.");

    // 3. Generate 30 days of historical data
    progressCallback("Generating 30 days of historical reports (calibrated)...");

    // We will batch stock reports, footfall, attendance, beds
    let stockReportsBatch = writeBatch(db);
    let count = 0;

    for (const fac of SEED_FACILITIES) {
      const isPalghar = fac.id === "fac-palghar-rh";
      const isJawhar = fac.id === "fac-jawhar-sdh";
      const isKasa = fac.id === "fac-kasa-phc";

      // Temporary holder to calculate forecasts
      const historicalStock: { [med: string]: any[] } = {};
      CONTROL_MEDICINES.forEach(m => historicalStock[m] = []);

      for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
        const date = new Date(today);
        date.setDate(today.getDate() - dayOffset);
        const dateStr = date.toISOString().split('T')[0];

        // --- FOOTFALL ---
        const baseFootfall = fac.type === "CHC" ? 120 : 40;
        const patientCount = Math.round(baseFootfall + (Math.sin(dayOffset) * 15) + (Math.random() * 20));
        const footfallRef = doc(db, `facilities/${fac.id}/footfall/${dateStr}`);
        stockReportsBatch.set(footfallRef, { patient_count: patientCount, date: dateStr });
        count++;

        // --- BEDS ---
        const totalBeds = fac.type === "CHC" ? 30 : 6;
        // High bed occupancy for Palghar RH to show bed unavailability issues
        const bedMultiplier = isPalghar ? 0.85 : 0.5;
        const occupiedBeds = Math.min(totalBeds, Math.round(totalBeds * (bedMultiplier + Math.sin(dayOffset) * 0.1 + Math.random() * 0.1)));
        const bedsRef = doc(db, `facilities/${fac.id}/beds/${dateStr}`);
        stockReportsBatch.set(bedsRef, { total_beds: totalBeds, occupied_beds: occupiedBeds, date: dateStr });
        count++;

        // --- ATTENDANCE ---
        // 4 doctors at CHC, 2 doctors at PHC
        const docsCount = fac.type === "CHC" ? 4 : 2;
        for (let dIdx = 0; dIdx < docsCount; dIdx++) {
          const docId = `doc_${dIdx + 1}`;
          // Kasa has high absenteeism
          const isAbsent = isKasa && docId === "doc_1" && (dayOffset % 4 === 0 || Math.random() < 0.2);
          const present = !isAbsent;

          const attId = `${docId}_${dateStr}`;
          const attRef = doc(db, `facilities/${fac.id}/attendance/${attId}`);
          stockReportsBatch.set(attRef, { doctor_id: docId, present, date: dateStr });
          count++;
        }

        // --- STOCK REPORTS ---
        // We report stock every 3 days to keep database writes reasonable but detailed
        if (dayOffset % 3 === 0 || dayOffset === 0) {
          for (const med of CONTROL_MEDICINES) {
            let baseQty = fac.type === "CHC" ? 1000 : 300;
            let dailyUse = fac.type === "CHC" ? 30 : 10;

            if (med === 'Paracetamol') {
              dailyUse = fac.type === "CHC" ? 45 : 15;
            } else if (med === 'ORS') {
              dailyUse = fac.type === "CHC" ? 35 : 12;
            }

            // Calibrate specific facilities for demo scenarios
            let qty = baseQty - (30 - dayOffset) * dailyUse;

            if (isPalghar && med === 'Paracetamol') {
              // Palghar RH runs dry on Paracetamol at the end
              qty = Math.max(5, 1200 - (30 - dayOffset) * 41); // steady drop to extremely low
            } else if (isJawhar && med === 'Paracetamol') {
              // Jawhar has large surplus of Paracetamol
              qty = 850; // constantly replenished/held high
            } else if (isPalghar && med === 'ORS') {
              // Palghar RH runs dry on ORS
              qty = Math.max(10, 800 - (30 - dayOffset) * 27);
            }

            // Ensure no negative quantities
            qty = Math.max(0, Math.round(qty));

            const reportId = `rep_${dateStr}_${med.replace(/\s+/g, '_')}`;
            const reportRef = doc(db, `facilities/${fac.id}/stock_reports/${reportId}`);
            
            const rData = {
              medicine_name: med,
              quantity: qty,
              reported_at: date.toISOString(),
              reported_by: "system_seeder"
            };

            stockReportsBatch.set(reportRef, rData);
            historicalStock[med].push(rData);
            count++;

            // Commit batch if getting close to 500
            if (count > 450) {
              await stockReportsBatch.commit();
              stockReportsBatch = writeBatch(db);
              count = 0;
            }
          }
        }
      }

      // Commit any leftovers from history before forecasting
      if (count > 0) {
        await stockReportsBatch.commit();
        stockReportsBatch = writeBatch(db);
        count = 0;
      }

      // --- FORECASTING ---
      // Run the forecasting algorithm over the generated history
      for (const med of CONTROL_MEDICINES) {
        const reports = historicalStock[med];
        const fc = calculateForecast(reports);
        const forecastRef = doc(db, `facilities/${fac.id}/forecasts/${med}`);
        
        stockReportsBatch.set(forecastRef, {
          days_to_stockout: fc.daysToStockout,
          confidence: fc.confidence,
          confidence_level: fc.confidenceLevel,
          generated_at: today.toISOString()
        });
        count++;

        if (count > 450) {
          await stockReportsBatch.commit();
          stockReportsBatch = writeBatch(db);
          count = 0;
        }
      }
    }

    // Final commit
    if (count > 0) {
      await stockReportsBatch.commit();
    }

    progressCallback("Database seeding completed successfully! Calibration perfect.");
    return { success: true };
  } catch (err: any) {
    console.error("Seeding failed:", err);
    progressCallback(`Error during seed: ${err.message}`);
    throw err;
  }
}
