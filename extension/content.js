(async function () {
  if (window.phishGuardLoaded) return;
  window.phishGuardLoaded = true;

  let badge = document.getElementById("phishguard-badge");

  if (!badge) {
    badge = document.createElement("div");
    badge.id = "phishguard-badge";

    badge.style.position = "fixed";
    badge.style.top = "15px";
    badge.style.right = "15px";
    badge.style.zIndex = "9999999";
    badge.style.padding = "12px 18px";
    badge.style.borderRadius = "10px";
    badge.style.color = "white";
    badge.style.fontWeight = "bold";
    badge.style.fontFamily = "Arial";
    badge.style.fontSize = "14px";
    badge.style.boxShadow = "0 4px 12px rgba(0,0,0,0.25)";
    badge.style.background = "#334155";
    badge.style.maxWidth = "260px";
    badge.style.lineHeight = "1.4";
    badge.style.cursor = "pointer";

    document.body.appendChild(badge);
  }

  badge.innerText = "PhishGuard: Scanning...";

  const url = window.location.href;

  // ==========================================
  // BADGE DISPLAY FUNCTION
  // ==========================================
  function updateBadge(verdict, score) {
    let color = "#22c55e";

    if (verdict === "High Risk") color = "#ef4444";
    else if (verdict === "Medium Risk") color = "#f59e0b";

    badge.style.background = color;
    badge.innerText = `PhishGuard: ${verdict} (${score}%)`;

    // Popup alert only for dangerous sites
    if (verdict === "High Risk") {
      setTimeout(() => {
        alert("⚠ Warning! Suspicious phishing website detected.");
      }, 300);
    }
  }

  // ==========================================
  // BACKEND SCAN
  // ==========================================
  async function backendScan() {
    try {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 5000);

      const res = await fetch("http://127.0.0.1:8000/scan-url", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url }),
        signal: controller.signal
      });

      const data = await res.json();

      updateBadge(
        data.verdict || "Low Risk",
        data.risk_score || 10
      );

    } catch (error) {
      fallbackScan();
    }
  }

  // ==========================================
  // LOCAL FALLBACK IF BACKEND FAILS
  // ==========================================
  function fallbackScan() {
    let risk = 10;

    if (url.includes("login")) risk += 25;
    if (url.includes("verify")) risk += 25;
    if (url.includes("bank")) risk += 20;
    if (url.startsWith("http://")) risk += 15;
    if (url.includes("-")) risk += 10;
    if (url.includes("@")) risk += 15;
    if (url.length > 40) risk += 10;

    let verdict = "Low Risk";

    if (risk >= 70) verdict = "High Risk";
    else if (risk >= 40) verdict = "Medium Risk";

    updateBadge(verdict, risk);
  }

  // ==========================================
  // RECEIVE MESSAGE FROM background.js
  // ==========================================
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "PHISH_RESULT") {
      const data = msg.payload;

      updateBadge(
        data.verdict || "Low Risk",
        data.risk_score || 10
      );
    }
  });

  // ==========================================
  // START SCAN
  // ==========================================
  backendScan();
})();