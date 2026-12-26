import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCxg3X1oYMayM8dS3YwS5FdlDkO6Ur7HWM",
  authDomain: "cbc-report-interpreter.firebaseapp.com",
  projectId: "cbc-report-interpreter",
  storageBucket: "cbc-report-interpreter.firebasestorage.app",
  messagingSenderId: "48351279097",
  appId: "1:48351279097:web:0c5005fae9f9927d53ef28",
  measurementId: "G-5B694M0NT9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();