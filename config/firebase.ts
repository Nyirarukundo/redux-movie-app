import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyD3r01Gl8d1wGWq__kB8MCML4iBdnuNYqI",
  authDomain: "movie-app-eb213.firebaseapp.com",
  projectId: "movie-app-eb213",
  storageBucket: "movie-app-eb213.firebasestorage.app",
  messagingSenderId: "64478518185",
  appId: "1:64478518185:web:ba08ab41337655625582b8",
  measurementId: "G-RZ8RR04VPL"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
