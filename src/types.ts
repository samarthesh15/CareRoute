export interface Facility {
  id: string;
  name: string;
  type: 'PHC' | 'CHC';
  district: string;
  lat: number;
  lng: number;
  phone_number: string;
}

export interface StockReport {
  id?: string;
  medicine_name: string;
  quantity: number;
  reported_at: string;
  reported_by: string;
}

export interface Footfall {
  patient_count: number;
  date: string;
}

export interface Attendance {
  doctor_id: string;
  present: boolean;
  date: string;
}

export interface Beds {
  total_beds: number;
  occupied_beds: number;
  date: string;
}

export interface Forecast {
  days_to_stockout: number;
  confidence: number;
  confidence_level?: 'Low' | 'Medium' | 'High';
  generated_at: string;
}

export interface Recommendation {
  id?: string;
  from_facility: string;
  to_facility: string;
  medicine_name: string;
  quantity: number;
  reasoning_text: string;
  status: 'pending' | 'approved' | 'rejected';
  generated_at: string;
}

// Controlled vocabulary for medicine/supply chain
export const CONTROL_MEDICINES = [
  'Paracetamol',
  'Amoxicillin',
  'ORS',
  'Albendazole',
  'Iron Folic Acid',
  'Zinc Tablets',
  'Pregnancy Test Kit',
  'Malaria Rapid Test Kit'
];

export interface DashboardStats {
  facilityId: string;
  facilityName: string;
  type: 'PHC' | 'CHC';
  currentStock: { [medName: string]: number };
  forecasts: { [medName: string]: Forecast };
  latestFootfall: number;
  latestBedOccupancy: { total: number; occupied: number };
  latestAttendance: { presentCount: number; totalCount: number; list: { doctor_id: string; present: boolean }[] };
  isFlagged: boolean;
  flagReasons: string[];
}
