import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyChJgi5c0wu3EvTnzReVWX-5irubAJz7K8",
  authDomain: "researchmate-3a188.firebaseapp.com",
  databaseURL: "https://researchmate-3a188-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "researchmate-3a188",
  storageBucket: "researchmate-3a188.firebasestorage.app",
  messagingSenderId: "88417067241",
  appId: "1:88417067241:web:1603e5c41e10e58b6c9078",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);

export default app;


