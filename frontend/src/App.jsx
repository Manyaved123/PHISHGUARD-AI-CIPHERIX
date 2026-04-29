import { useState, useEffect } from "react";

function App() {
  const backendURL = "http://127.0.0.1:8000";

  const [mode, setMode] = useState("url");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState("Fake URL");
  const [reportValue, setReportValue] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [reports, setReports] = useState([]);
  const [reportMsg, setReportMsg] = useState("");
  const [lang, setLang] = useState("EN");
  // Dashboard History
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("scanHistory")) || [];
  setHistory(saved);

  const savedReports =
    JSON.parse(localStorage.getItem("scamReports")) || [];
  setReports(savedReports);
}, []);

  // ----------------------------
  // DASHBOARD CALCULATIONS
  // ----------------------------
  const totalScans = history.length;

  const threatsBlocked = history.filter(
    (item) => item.verdict !== "Low Risk"
  ).length;

  const avgRisk =
    totalScans > 0
      ? Math.round(
          history.reduce((sum, item) => sum + item.score, 0) / totalScans
        )
      : 0;

  const safetyScore = Math.max(100 - avgRisk, 0);

  const todayThreats = history.filter((item) => {
    const today = new Date().toLocaleDateString();
    return (
      item.date.includes(today) &&
      item.verdict !== "Low Risk"
    );
  }).length;

  // ----------------------------
  // COMMON SAVE FUNCTION
  // ----------------------------
  function saveHistory(data, type) {
    const newItem = {
      type,
      score: data.risk_score,
      verdict: data.verdict,
      date: new Date().toLocaleString()
    };

    const updated = [newItem, ...history];
    setHistory(updated);
    localStorage.setItem("scanHistory", JSON.stringify(updated));
  }
  function speak(verdict) {
  let text = "";

  if (verdict === "High Risk") {
    text = "Warning. Dangerous link detected.";
  } 
  else if (verdict === "Medium Risk") {
    text = "Be careful. Suspicious content found.";
  } 
  else {
    text = "Looks safe.";
  }

  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = "en-IN";
  msg.rate = 1;
  msg.pitch = 1;

  speechSynthesis.cancel();
  speechSynthesis.speak(msg);
}
  function finishScan(data, type) {
  setResult(data);
  saveHistory(data, type);

  if (data.verdict === "High Risk") {
    speak(
      lang === "EN"
        ? "Danger. Do not proceed."
        : "APAAYAA. "
    );
  } else if (data.verdict === "Medium Risk") {
    speak(
      lang === "EN"
        ? "Be careful."
        : "Savdhan rahiye."
    );
  } else {
    speak(
      lang === "EN"
        ? "Looks safe."
        : "Yeh surakshit lagta hai."
    );
  }
}
  function speak(text) {
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = lang === "EN" ? "en-US" : "hi-IN";
  speechSynthesis.speak(msg);
}
  // ----------------------------
  // URL SCAN
  // ----------------------------
  async function scanURL() {
    if (!url.trim()) return alert("Enter URL");

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`${backendURL}/scan-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url })
      });

      const data = await res.json();
      finishScan(data, "URL");
    } catch {
      alert("Backend connection failed");
    }

    setLoading(false);
  }

  // ----------------------------
  // TEXT SCAN
  // ----------------------------
  async function scanText() {
    if (!text.trim()) return alert("Enter message");

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`${backendURL}/scan-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
      });

      const data = await res.json();
      finishScan(data, "Message");
    } catch {
      alert("Backend connection failed");
    }

    setLoading(false);
  }

  // ----------------------------
  // IMAGE SCAN
  // ----------------------------
  async function scanImage() {
    if (!image) return alert("Choose screenshot");

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", image);

    try {
      const res = await fetch(`${backendURL}/scan-image`, {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      finishScan(data, "Screenshot");
    } catch {
      alert("Backend connection failed");
    }

    setLoading(false);
  }
  function submitReport() {
  if (!reportValue.trim()) return alert("Enter report details");

  const newReport = {
    type: reportType,
    value: reportValue,
    desc: reportDesc,
    date: new Date().toLocaleString()
  };

  const updated = [newReport, ...reports];

  setReports(updated);
  localStorage.setItem(
    "scamReports",
    JSON.stringify(updated)
  );

  setReportValue("");
  setReportDesc("");
  setReportMsg("✅ Scam reported successfully!");
}
  // ----------------------------
  // COLORS
  // ----------------------------
  function getColor(verdict) {
    if (verdict === "High Risk") return "#ef4444";
    if (verdict === "Medium Risk") return "#f59e0b";
    return "#22c55e";
  }

  function getTip(verdict) {
  if (lang === "KN") {
    if (verdict === "High Risk")
      return "OTP, password ಅಥವಾ ಬ್ಯಾಂಕ್ ಮಾಹಿತಿ ಹಂಚಬೇಡಿ.";

    if (verdict === "Medium Risk")
      return "ಮೊದಲು ಪರಿಶೀಲಿಸಿ ನಂತರ ಮುಂದುವರಿಯಿರಿ.";

    return "ಇದು ಸುರಕ್ಷಿತವಾಗಿರಬಹುದು, ಆದರೂ ಜಾಗ್ರತೆ ಇರಲಿ.";
  }

  if (verdict === "High Risk")
    return "Avoid clicking links. Never share OTP or passwords.";

  if (verdict === "Medium Risk")
    return "Verify sender carefully.";

  return "Looks safer. Stay cautious.";
}

  function getSafetyStatus() {
    if (safetyScore >= 80) return "Excellent";
    if (safetyScore >= 60) return "Good";
    if (safetyScore >= 40) return "Warning";
    return "Critical";
  }

  return (
    <div style={page}>
      <h1 style={{ fontSize: "58px", marginBottom: "10px" }}>
  PhishGuard AI
</h1>

<p style={{ color: "#cbd5e1", fontSize: "18px" }}>
  {lang === "EN"
    ? "Smart Phishing Detection + Personal Risk Dashboard"
    : "ಸ್ಮಾರ್ಟ್ ಫಿಷಿಂಗ್ ರಕ್ಷಣೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್"}
</p>

<button
  style={{
    ...btn,
    marginTop: "12px",
    background: "#2563eb"
  }}
  onClick={() =>
    setLang(lang === "EN" ? "KN" : "EN")
  }
>
  {lang === "EN"
    ? "Language: EN"
    : "ಭಾಷೆ: ಕನ್ನಡ"}
</button>
      <button
  style={btn}
  onClick={() =>
    setLang(lang === "EN" ? "HI" : "EN")
  }
>
  Language: {lang}
</button>
      {/* DASHBOARD */}
      <div style={statsWrap}>
        <div style={card}>
          <h3>Total Scans</h3>
          <p style={bigNum}>{totalScans}</p>
        </div>

        <div style={card}>
          <h3>Threats Blocked</h3>
          <p style={bigNum}>{threatsBlocked}</p>
        </div>

        <div style={card}>
          <h3>Safety Score</h3>
          <p style={bigNum}>{safetyScore}</p>
        </div>

        <div style={card}>
          <h3>Status</h3>
          <p style={bigNum}>{getSafetyStatus()}</p>
        </div>

        <div style={card}>
          <h3>Today Threats</h3>
          <p style={bigNum}>{todayThreats}</p>
        </div>
        <div style={card}>
  <h3>Community Reports</h3>
  <p style={bigNum}>{reports.length}</p>
</div>
      </div>

      {/* MODE BUTTONS */}
      <div style={{ marginTop: "35px" }}>
        <button
          style={{
            ...tab,
            backgroundColor: mode === "url" ? "#16a34a" : "#334155"
          }}
          onClick={() => {
            setMode("url");
            setResult(null);
          }}
        >
          URL Scanner
        </button>

        <button
          style={{
            ...tab,
            backgroundColor: mode === "text" ? "#16a34a" : "#334155"
          }}
          onClick={() => {
            setMode("text");
            setResult(null);
          }}
        >
          SMS / Email
        </button>

        <button
          style={{
            ...tab,
            backgroundColor: mode === "image" ? "#16a34a" : "#334155"
          }}
          onClick={() => {
            setMode("image");
            setResult(null);
          }}
        >
          Screenshot
        </button>
        <button
  style={{
    ...tab,
    backgroundColor:
      mode === "report" ? "#16a34a" : "#334155"
  }}
  onClick={() => {
    setMode("report");
    setResult(null);
  }}
>
  Report Scam
</button>
      </div>

      {/* URL */}
      {mode === "url" && (
        <div style={{ marginTop: "35px" }}>
          <input
            style={input}
            placeholder="Enter suspicious URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <br />
          <button style={btn} onClick={scanURL}>
            Scan URL
          </button>
        </div>
      )}

      {/* TEXT */}
      {mode === "text" && (
        <div style={{ marginTop: "35px" }}>
          <textarea
            rows="6"
            cols="60"
            style={input}
            placeholder="Paste suspicious SMS / Email"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <br />
          <button style={btn} onClick={scanText}>
            Scan Message
          </button>
        </div>
      )}

      {/* IMAGE */}
      {mode === "image" && (
        <div style={{ marginTop: "35px" }}>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
          <br />
          <button style={btn} onClick={scanImage}>
            Scan Screenshot
          </button>
        </div>
      )}
      {mode === "report" && (
  <div style={{ marginTop: "35px" }}>
    <select
      style={input}
      value={reportType}
      onChange={(e) => setReportType(e.target.value)}
    >
      <option>Fake URL</option>
      <option>Scam Number</option>
      <option>Fraud SMS</option>
      <option>Fake UPI ID</option>
      <option>Job Scam</option>
    </select>

    <br /><br />

    <input
      style={input}
      placeholder="Enter URL / Number / UPI / Message"
      value={reportValue}
      onChange={(e) =>
        setReportValue(e.target.value)
      }
    />

    <br /><br />

    <textarea
      rows="5"
      style={input}
      placeholder="Describe scam details"
      value={reportDesc}
      onChange={(e) =>
        setReportDesc(e.target.value)
      }
    />

    <br />

    <button style={btn} onClick={submitReport}>
      Submit Report
    </button>

    {reportMsg && (
      <p style={{ color: "#22c55e", marginTop: "15px" }}>
        {reportMsg}
      </p>
    )}
  </div>
)}

      {/* LOADING */}
      {loading && (
        <p style={{ marginTop: "25px", color: "#22c55e" }}>
          🔍 AI scanning...
        </p>
      )}

      {/* RESULT */}
      {result && (
        <div style={resultBox}>
          <h2 style={{ textAlign: "center" }}>Scan Result</h2>
           <div
  style={{
    padding: "14px",
    borderRadius: "12px",
    textAlign: "center",
    fontSize: "22px",
    fontWeight: "bold",
    background:
      result.verdict === "High Risk"
        ? "#ef4444"
        : result.verdict === "Medium Risk"
        ? "#f59e0b"
        : "#22c55e"
  }}
>
  {result.verdict === "High Risk"
  ? lang === "EN"
    ? "🔴 DANGER"
    : "🔴 ಅಪಾಯ"
  : result.verdict === "Medium Risk"
  ? lang === "EN"
    ? "🟡 BE CAREFUL"
    : "🟡 ಜಾಗ್ರತೆ"
  : lang === "EN"
  ? "🟢 SAFE"
  : "🟢 ಸುರಕ್ಷಿತ"}
</div>
          <p><strong>Risk Meter</strong></p>

          <div style={meterOuter}>
            <div
              style={{
                width: `${result.risk_score}%`,
                height: "100%",
                background: getColor(result.verdict)
              }}
            ></div>
          </div>

          <p><strong>Risk Score:</strong> {result.risk_score}/100</p>

          <p>
            <strong>Verdict:</strong>{" "}
            <span
              style={{
                color: getColor(result.verdict),
                fontWeight: "bold"
              }}
            >
              {result.verdict}
            </span>
          </p>

          <p><strong>Reasons:</strong></p>

          <ul>
            {result.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          <hr style={{ borderColor: "#334155" }} />

          <p>
            <strong>Tip:</strong> {getTip(result.verdict)}
          </p>
        </div>
      )}
      <button
  style={{
    ...btn,
    background: "#dc2626"
  }}
  onClick={() =>
    alert(
      "1. Change Password\n2. Contact Bank\n3. Block Card\n4. Report Scam"
    )
  }
>
  I Already Clicked Link
</button>
      {/* RECENT HISTORY */}
      <div style={historyBox}>
        <h2>Recent Activity</h2>

        {history.slice(0, 5).map((item, i) => (
          <div key={i} style={historyItem}>
            <span>{item.type}</span>
            <span>{item.verdict}</span>
            <span>{item.score}%</span>
          </div>
          
        ))}

        {history.length === 0 && <p>No scans yet</p>}
      </div>
      <div style={historyBox}>
  <h2>Recent Scam Reports</h2>

  {reports.slice(0, 5).map((item, i) => (
    <div key={i} style={historyItem}>
      <span>{item.type}</span>
      <span>{item.value}</span>
      <span>{item.date}</span>
    </div>
  ))}

  {reports.length === 0 && (
    <p>No scam reports yet</p>
  )}
</div>
      <p style={{ marginTop: "40px", color: "#94a3b8" }}>
        Powered by AI Threat Intelligence
      </p>
    </div>
    
  );
}

/* ---------------- STYLES ---------------- */

const page = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top left, #1e293b 0%, #0f172a 45%, #020617 100%)",
  color: "white",
  padding: "40px 24px",
  textAlign: "center",
  fontFamily: "Inter, Arial, sans-serif"
};

const statsWrap = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "18px",
  maxWidth: "1100px",
  margin: "32px auto"
};

const card = {
  background: "rgba(30,41,59,0.72)",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(255,255,255,0.06)",
  padding: "22px",
  borderRadius: "18px",
  boxShadow: "0 12px 28px rgba(0,0,0,0.35)"
};

const bigNum = {
  fontSize: "34px",
  fontWeight: "700",
  marginTop: "12px"
};

const tab = {
  padding: "14px 24px",
  margin: "6px",
  border: "none",
  borderRadius: "12px",
  color: "white",
  cursor: "pointer",
  fontWeight: "600",
  fontSize: "15px",
  minWidth: "150px",
  transition: "0.25s"
};

const input = {
  width: "560px",
  maxWidth: "95%",
  padding: "16px 18px",
  borderRadius: "14px",
  border: "1px solid #334155",
  background: "#0f172a",
  color: "white",
  fontSize: "16px",
  marginTop: "10px",
  outline: "none"
};

const btn = {
  marginTop: "22px",
  padding: "14px 34px",
  background:
    "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)",
  color: "white",
  border: "none",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: "700",
  fontSize: "15px",
  boxShadow: "0 10px 20px rgba(34,197,94,0.25)"
};

const resultBox = {
  width: "700px",
  maxWidth: "96%",
  margin: "42px auto",
  background: "rgba(30,41,59,0.78)",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(255,255,255,0.06)",
  padding: "30px",
  borderRadius: "20px",
  textAlign: "left",
  boxShadow: "0 15px 35px rgba(0,0,0,0.35)"
};

const meterOuter = {
  width: "100%",
  height: "16px",
  background: "#334155",
  borderRadius: "999px",
  overflow: "hidden",
  marginBottom: "18px",
  marginTop: "10px"
};

const historyBox = {
  width: "760px",
  maxWidth: "96%",
  margin: "34px auto",
  background: "rgba(30,41,59,0.78)",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(255,255,255,0.06)",
  padding: "28px",
  borderRadius: "20px",
  textAlign: "left",
  boxShadow: "0 15px 35px rgba(0,0,0,0.35)"
};

const historyItem = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr 1fr",
  gap: "10px",
  padding: "14px 0",
  borderBottom: "1px solid #334155",
  alignItems: "center"
  
};
export default App;