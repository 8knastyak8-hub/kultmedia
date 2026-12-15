// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBQR6L2hlk1WlRFvUdhv8iZK3TnpNmvwLQ",
  authDomain: "kult-16cf4.firebaseapp.com",
  projectId: "kult-16cf4",
  storageBucket: "kult-16cf4.firebasestorage.app",
  messagingSenderId: "101538484148",
  appId: "1:101538484148:web:b2ce15b32db6a090c82ce1",
  measurementId: "G-64KNVX3TMW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
