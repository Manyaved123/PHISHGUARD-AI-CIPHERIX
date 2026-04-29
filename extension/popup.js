async function scanCurrentSite() {
  const resultBox = document.getElementById("result");

  resultBox.style.background = "#334155";
  resultBox.innerHTML = "Scanning automatically...";

  let [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  const url = tab.url;

  try {
    const res = await fetch("http://127.0.0.1:8000/scan-url", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const data = await res.json();

    let color = "#22c55e";

    if (data.verdict === "High Risk") color = "#ef4444";
    else if (data.verdict === "Medium Risk") color = "#f59e0b";

    resultBox.style.background = color;

    resultBox.innerHTML =
      `URL:<br>${url}<br><br>` +
      `Risk Score: ${data.risk_score}/100<br>` +
      `Verdict: ${data.verdict}<br><br>` +
      data.reasons.join("<br>");

  } catch {
    resultBox.style.background = "#ef4444";
    resultBox.innerHTML = "Backend not running";
  }
}

scanCurrentSite();