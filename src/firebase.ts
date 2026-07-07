import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "deploy-tryv1",
  appId: "1:12437041793:web:a60a9afea063b8a730d380",
  apiKey: "AIzaSyAXi2x56LOKB3Km5EtMVuQ8mXzVH8gkURI",
  authDomain: "deploy-tryv1.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-66926a48-6fda-4fac-8130-18368a9c6774",
  storageBucket: "deploy-tryv1.firebasestorage.app",
  messagingSenderId: "12437041793"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with custom databaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

export const auth = getAuth(app);
