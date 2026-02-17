// practice.js
// يختار اللغة + السيناريو + يشغل Speech Recognition + يحسب Score + يحفظ Firebase

import "./auth.js";
import { auth, db } from "./firebase.js";
import { similarityScore, simpleDiff } from "./utils.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

// عناصر الصفحة
const pageTitle = document.getElementById("pageTitle");
const scenarioSelect = document.getElementById("scenarioSelect");
const targetSentence = document.getElementById("targetSentence");
const newSentenceBtn = document.getElementById("newSentenceBtn");

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const recognizedText = document.getElementById("recognizedText");

const statusPill = document.getElementById("statusPill");
const scoreNum = document.getElementById("scoreNum");
const scoreNote = document.getElementById("scoreNote");
const diffBox = document.getElementById("diffBox");
const saveBtn = document.getElementById("saveBtn");

// نقرأ اللغة من الرابط
const params = new URLSearchParams(location.search);
const lang = params.get("lang") === "tr" ? "tr" : "en";

// نغير عنوان الصفحة
pageTitle.textContent = lang === "en" ? "English Practice" : "Turkish Practice";

// سيناريوهات جاهزة
const scenarios = {
  en: [
    { id: "job", name: "Job Interview", sentences: [
      "Hello, I am happy to meet you.",
      "I have experience in JavaScript and web development.",
      "I am a fast learner and I work well in a team."
    ]},
    { id: "travel", name: "Travel", sentences: [
      "Excuse me, where is the nearest metro station?",
      "I would like to book a room for two nights.",
      "How much does this ticket cost?"
    ]},
    { id: "daily", name: "Daily Life", sentences: [
      "Can you help me, please?",
      "I am looking for a coffee shop.",
      "What time do you open?"
    ]}
  ],
  tr: [
    { id: "travel", name: "Seyahat (Travel)", sentences: [
      "Merhaba, metro istasyonu nerede?",
      "Bir oda ayırtmak istiyorum.",
      "Bu bilet ne kadar?"
    ]},
    { id: "shopping", name: "Alışveriş (Shopping)", sentences: [
      "Bu ürünün fiyatı nedir?",
      "İndirim var mı?",
      "Kredi kartı ile ödeyebilir miyim?"
    ]},
    { id: "daily", name: "Günlük (Daily)", sentences: [
      "Bana yardım eder misiniz?",
      "Teşekkür ederim.",
      "Saat kaçta açıyorsunuz?"
    ]}
  ]
};

function fillScenarios() {
  scenarioSelect.innerHTML = "";
  for (const sc of scenarios[lang]) {
    const opt = document.createElement("option");
    opt.value = sc.id;
    opt.textContent = sc.name;
    scenarioSelect.appendChild(opt);
  }
}

function currentScenario() {
  const id = scenarioSelect.value;
  return scenarios[lang].find(s => s.id === id);
}

function pickRandomSentence() {
  const sc = currentScenario();
  const list = sc.sentences;
  const random = list[Math.floor(Math.random() * list.length)];
  targetSentence.textContent = random;

  recognizedText.value = "";
  scoreNum.textContent = "—%";
  scoreNote.textContent = "تكلم أول وبعدين بنحسب النسبة";
  diffBox.textContent = "—";
  saveBtn.disabled = true;

  lastScore = null;
}

function setStatus(type, text) {
  statusPill.textContent = text;
  statusPill.classList.remove("pill-idle", "pill-live", "pill-ok");
  if (type === "idle") statusPill.classList.add("pill-idle");
  if (type === "live") statusPill.classList.add("pill-live");
  if (type === "ok") statusPill.classList.add("pill-ok");
}

// Speech Recognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let lastScore = null;

function setupRecognition() {
  if (!SpeechRecognition) {
    setStatus("idle", "Not supported");
    startBtn.disabled = true;
    stopBtn.disabled = true;
    scoreNote.textContent = "متصفحك ما يدعم Speech Recognition. جربي Chrome.";
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = lang === "en" ? "en-US" : "tr-TR";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    setStatus("live", "Listening…");
    startBtn.disabled = true;
    stopBtn.disabled = false;
  };

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    recognizedText.value = text;

    const target = targetSentence.textContent;
    const score = similarityScore(target, text);
    const percent = Math.round(score * 100);
    lastScore = percent;

    scoreNum.textContent = percent + "%";
    scoreNote.textContent = percent >= 80 ? "ممتاز 👌" : (percent >= 60 ? "جيد، يحتاج تحسين بسيط" : "حاولي مرة ثانية");

    const diff = simpleDiff(target, text);
    diffBox.textContent =
      `Missing words: ${diff.missing.length ? diff.missing.join(", ") : "None"}\n` +
      `Extra words: ${diff.extra.length ? diff.extra.join(", ") : "None"}`;

    setStatus("ok", "Scored ✅");
    saveBtn.disabled = false;
  };

  recognition.onerror = () => {
    setStatus("idle", "Error");
    scoreNote.textContent = "صار خطأ في المايك/التعرف. تأكدي من السماح للمايك.";
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };

  recognition.onend = () => {
    if (statusPill.textContent === "Listening…") setStatus("idle", "Idle");
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };
}

startBtn.addEventListener("click", () => {
  if (recognition) recognition.start();
});

stopBtn.addEventListener("click", () => {
  if (recognition) recognition.stop();
});

scenarioSelect.addEventListener("change", pickRandomSentence);
newSentenceBtn.addEventListener("click", pickRandomSentence);

saveBtn.addEventListener("click", async () => {
  if (lastScore === null) return;

  const user = auth.currentUser;
  if (!user) {
    alert("لازم تسجلين دخول أول (Sign In) عشان نحفظ نتيجتك.");
    return;
  }

  const payload = {
    uid: user.uid,
    lang,
    scenarioId: scenarioSelect.value,
    target: targetSentence.textContent,
    said: recognizedText.value,
    score: lastScore,
    createdAt: serverTimestamp()
  };

  saveBtn.disabled = true;
  const oldText = saveBtn.textContent;
  saveBtn.textContent = "Saving...";

  try {
    await addDoc(collection(db, "results"), payload);
    saveBtn.textContent = "Saved ✅";
    setTimeout(() => {
      saveBtn.textContent = oldText;
      saveBtn.disabled = false;
    }, 900);
  } catch (err) {
    console.error(err);
    alert("صار خطأ أثناء الحفظ. راجعي Firebase config / rules.");
    saveBtn.textContent = oldText;
    saveBtn.disabled = false;
  }
});

// تشغيل الصفحة
fillScenarios();
pickRandomSentence();
setupRecognition();

onAuthStateChanged(auth, () => {
  // ما نحتاج شيء هنا الآن
});
