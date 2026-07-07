import { Facility } from './types';

export const SEED_FACILITIES: Facility[] = [
  {
    id: "fac-palghar-rh",
    name: "Palghar Rural Hospital",
    type: "CHC",
    district: "Palghar",
    lat: 19.6967,
    lng: 72.7656,
    phone_number: "+14155238886" // Twilio sandbox number
  },
  {
    id: "fac-manor-phc",
    name: "Manor Primary Health Center",
    type: "PHC",
    district: "Palghar",
    lat: 19.6467,
    lng: 72.9103,
    phone_number: "+919876543210"
  },
  {
    id: "fac-kasa-phc",
    name: "Kasa Primary Health Center",
    type: "PHC",
    district: "Palghar",
    lat: 19.9234,
    lng: 72.9647,
    phone_number: "+919876543211"
  },
  {
    id: "fac-jawhar-sdh",
    name: "Jawhar Sub-District Hospital",
    type: "CHC",
    district: "Palghar",
    lat: 19.9056,
    lng: 73.2281,
    phone_number: "+919876543212"
  },
  {
    id: "fac-vikramgad-phc",
    name: "Vikramgad Primary Health Center",
    type: "PHC",
    district: "Palghar",
    lat: 19.7942,
    lng: 73.0954,
    phone_number: "+919876543213"
  },
  {
    id: "fac-wada-chc",
    name: "Wada Community Health Center",
    type: "CHC",
    district: "Palghar",
    lat: 19.6543,
    lng: 73.1342,
    phone_number: "+919876543214"
  }
];

export const DEMO_DOCTORS = [
  "Dr. Amit Sharma",
  "Dr. Priya Patel",
  "Dr. Rajesh Kumar",
  "Dr. Sneha Patil"
];
