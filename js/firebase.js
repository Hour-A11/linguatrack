// firebase.js
// هذا الملف مسؤول عن تشغيل Firebase مرة وحدة فقط

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";

// إعدادات مشروعك (من Firebase Console)
const firebaseConfig = {
  apiKey: "AIzaSyACSfxPb28cOHxzEit_2fw6n-5klkWQOJg",
  authDomain: "linguatrack-app.firebaseapp.com",
  projectId: "linguatrack-app",
  storageBucket: "linguatrack-app.firebasestorage.app",
  messagingSenderId: "717397565032",
  appId: "1:717397565032:web:2f65ab07efed9221fa65dd",
  measurementId: "G-VQG447SHMD"
};

// تشغيل Firebase
export const app = initializeApp(firebaseConfig);

// خدمات Firebase اللي نحتاجها
export const auth = getAuth(app);
export const db = getFirestore(app);

