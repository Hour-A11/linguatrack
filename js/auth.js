// auth.js
// مهمته: يراقب تسجيل الدخول ويشغل زر Sign In / Sign Out

import { auth } from "./firebase.js";

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const userStatus = document.getElementById("userStatus");
const authBtn = document.getElementById("authBtn");

// لو الصفحة ما فيها العناصر هذي، نطلع بدون مشاكل
if (!userStatus || !authBtn) {
  // لا شيء
} else {
  const provider = new GoogleAuthProvider();

  // مراقبة حالة المستخدم
  onAuthStateChanged(auth, (user) => {
    if (user) {
      userStatus.textContent = user.email || "Signed in";
      authBtn.textContent = "Sign Out";

      authBtn.onclick = async () => {
        await signOut(auth);
      };
    } else {
      userStatus.textContent = "Not signed in";
      authBtn.textContent = "Sign In";

      authBtn.onclick = async () => {
        await signInWithPopup(auth, provider);
      };
    }
  });
}

