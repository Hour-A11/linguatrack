// dashboard.js
// يجلب نتائج المستخدم من Firestore ويعرضها + يحسب احصائيات

import "./auth.js";
import { auth, db } from "./firebase.js";
import { formatDate } from "./utils.js";

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const sessionsCount = document.getElementById("sessionsCount");
const avgScore = document.getElementById("avgScore");
const bestLang = document.getElementById("bestLang");

const resultsBody = document.getElementById("resultsBody");
const langFilter = document.getElementById("langFilter");

let allResults = [];

async function loadResults(uid) {
  const q = query(
    collection(db, "results"),
    where("uid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(50)
  );

  const snap = await getDocs(q);
  return snap.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date()
    };
  });
}

function renderStats(results) {
  sessionsCount.textContent = results.length;

  if (!results.length) {
    avgScore.textContent = "—%";
    bestLang.textContent = "—";
    return;
  }

  const sum = results.reduce((acc, r) => acc + (r.score || 0), 0);
  const avg = Math.round(sum / results.length);
  avgScore.textContent = avg + "%";

  const en = results.filter(r => r.lang === "en");
  const tr = results.filter(r => r.lang === "tr");

  const avgEn = en.length ? en.reduce((a, r) => a + r.score, 0) / en.length : 0;
  const avgTr = tr.length ? tr.reduce((a, r) => a + r.score, 0) / tr.length : 0;

  if (avgEn === 0 && avgTr === 0) bestLang.textContent = "—";
  else bestLang.textContent = avgEn >= avgTr ? "English" : "Turkish";
}

function renderTable(results) {
  if (!results.length) {
    resultsBody.innerHTML = `<tr><td colspan="4" class="muted">No data yet…</td></tr>`;
    return;
  }

  resultsBody.innerHTML = results.map(r => {
    const date = formatDate(r.createdAt);
    const langLabel = r.lang === "en" ? "English" : "Turkish";
    const scenario = r.scenarioId || "-";
    const score = (r.score ?? "-") + "%";

    return `
      <tr>
        <td>${date}</td>
        <td>${langLabel}</td>
        <td>${scenario}</td>
        <td><strong>${score}</strong></td>
      </tr>
    `;
  }).join("");
}

function applyFilter() {
  const f = langFilter.value;
  const filtered = (f === "all") ? allResults : allResults.filter(r => r.lang === f);
  renderStats(filtered);
  renderTable(filtered);
}

langFilter.addEventListener("change", applyFilter);

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    sessionsCount.textContent = "—";
    avgScore.textContent = "—%";
    bestLang.textContent = "—";
    resultsBody.innerHTML = `<tr><td colspan="4" class="muted">Sign in to see your results.</td></tr>`;
    return;
  }

  try {
    allResults = await loadResults(user.uid);
    applyFilter();
  } catch (err) {
    console.error(err);
    resultsBody.innerHTML = `<tr><td colspan="4" class="muted">Error loading data. Check Firestore rules/config.</td></tr>`;
  }
});

