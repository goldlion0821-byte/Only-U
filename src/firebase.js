// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
// For Firebase JS SDK v9-compat and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB9ANPwPNHZGNn-Y47rm5oS6MlLytbNdE0",
  authDomain: "onlyu-51b97.firebaseapp.com",
  projectId: "onlyu-51b97",
  storageBucket: "onlyu-51b97.firebasestorage.app",
  messagingSenderId: "908235269013",
  appId: "1:908235269013:web:fae9cab0b62a2cee3e0c9c",
  measurementId: "G-D37T57462H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Firebase Storage and get a reference to the service
export const storage = getStorage(app);

// Initialize Firebase Realtime Database and get a reference to the service
export const rtdb = getDatabase(app);

export default app;
