// utils.js
// هنا نحط دوال مساعدة نستخدمها في أكثر من صفحة

// تنظيف النص (عشان المقارنة تكون أعدل)
export function normalizeText(s) {
  return (s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")  // يشيل الرموز (يدعم لغات كثيرة)
    .replace(/\s+/g, " ")
    .trim();
}

// Edit Distance (Levenshtein) = خوارزمية بسيطة لحساب الفرق بين نصين
export function editDistance(a, b) {
  a = a || "";
  b = b || "";

  const dp = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,      // حذف
        dp[i][j - 1] + 1,      // إضافة
        dp[i - 1][j - 1] + cost // تغيير
      );
    }
  }
  return dp[a.length][b.length];
}

// similarity = نحول الفرق إلى نسبة (0..1)
export function similarityScore(a, b) {
  const A = normalizeText(a);
  const B = normalizeText(b);

  const longer = A.length >= B.length ? A : B;
  const shorter = A.length >= B.length ? B : A;

  if (longer.length === 0) return 1;

  const dist = editDistance(longer, shorter);
  const score = (longer.length - dist) / longer.length;

  // نضمن النتيجة بين 0 و 1
  return Math.max(0, Math.min(1, score));
}

// مقارنة بسيطة تعرض الكلمات المختلفة (مو Perfect، بس مفيدة)
export function simpleDiff(target, said) {
  const t = normalizeText(target).split(" ");
  const s = normalizeText(said).split(" ");

  // نطلع كلمات ناقصة أو مختلفة بشكل بسيط
  const missing = t.filter(w => !s.includes(w));
  const extra = s.filter(w => !t.includes(w));

  return { missing, extra };
}

// تحويل التاريخ لصيغة لطيفة
export function formatDate(d) {
  const dt = new Date(d);
  return dt.toLocaleString();
}
