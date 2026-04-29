PhishGuard AI — Intelligent Phishing Detection & Prevention System
AI-powered real-time phishing detection using URL analysis, NLP, and visual similarity — with a browser extension and full-stack web dashboard.
🚨 Problem Statement
Phishing attacks using fake banking websites, emails, and SMS messages are increasingly sophisticated. Traditional methods fail to catch **zero-day phishing attacks**. PhishGuard AI solves this using a multi-modal detection engine that analyzes threats in real-time.
✨ Key Features

| # | Feature | Description |

| 1 | 🔗 URL Phishing Detection | ML model analyzing lexical & domain features of URLs |
| 2 | 📧 Text/SMS Analysis | NLP classifier detecting phishing intent in messages |
| 3 | 🌐 Website Clone Detection | Visual similarity matching against real bank references |
| 4 | ⚡ Real-Time Detection API | Instant prediction with Low / Medium / High risk scoring |
| 5 | 🔔 Alert & Prevention System | Dynamic safety alerts with prevention tips |
| 6 | 🎙️ Voice Assistant | One-tap voice-activated safety check |
| 7 | 🌍 Local Language Support | Telugu → English for regional accessibility |
| 8 | 📊 User Risk Dashboard | Safety score, threats blocked & today's threat feed |
| 9 | 📢 Fraud Alert Reporting | Community scam reporting & recent check-ins |
| 10 | 🧩 Browser Extension | Chrome extension for real-time browsing protection |


## 🗂️ Project Structure

```
PhishGuardAI/
├── backend/
│   ├── references/          # Real bank website images (SBI, PayPal, Amazon)
│   ├── main.py              # Flask API entry point
│   ├── clip_scan.py         # CLIP-based visual similarity
│   ├── image_match.py       # Image matching logic
│   ├── similarity_scan.py   # Screenshot comparison engine
│   ├── url_model.pkl        # Trained URL classifier
│   ├── text_model.pkl       # Trained NLP classifier
│   ├── text_model_advanced.pkl
│   ├── live_url_model.pkl
│   └── requirements.txt
├── extension/               # Chrome Browser Extension
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── popup.html
│   └── popup.js
├── frontend/                # React + Vite Dashboard
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
└── datasets/
    ├── url_data.csv
    ├── train_url_model.py
    ├── train_text_model.py
    ├── train_text_advanced.py
    └── train_live_model.py
```

---

## 🛠️ Tech Stack

**Backend:** Python, Flask, Scikit-learn, CLIP, OpenCV, NLTK  
**Frontend:** React.js, Vite, CSS3  
**Extension:** Chrome MV3, JavaScript, HTML  
**Models:** Random Forest, TF-IDF + Logistic Regression, CLIP Visual Model  

---

## 🚀 Setup & Run

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Chrome Extension
1. Go to `chrome://extensions/`
2. Enable **Developer Mode**
3. Click **Load Unpacked** → select `/extension` folder

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/analyze-url` | Scan a URL for phishing |
| POST | `/analyze-text` | Scan email/SMS content |
| POST | `/similarity-scan` | Compare website screenshot |
| GET | `/stats` | Fetch dashboard statistics |

**Sample Response:**
```json
{
  "risk_level": "HIGH",
  "confidence": 91.3,
  "prediction": "PHISHING",
  "reasons": ["Suspicious TLD", "Brand impersonation", "New domain"]
}
```

---

## 🧠 ML Models

| Model | Algorithm | Purpose |
|---|---|---|
| `url_model.pkl` | Random Forest | URL phishing detection |
| `text_model.pkl` | TF-IDF + Logistic Regression | Email/SMS classification |
| `text_model_advanced.pkl` | Advanced NLP | High-accuracy text detection |
| `clip_scan.py` | CLIP (OpenAI) | Visual website clone detection |

---

## 📈 Performance

| Module | Metric |
|---|---|
| URL Detection | ~94% Accuracy |
| Text Classification | ~91% F1 Score |
| Visual Similarity | ~88% Precision |
| Response Time | < 2 seconds |

---

## 🔮 Future Scope

- Mobile app (Android/iOS)
- LLM-based advanced text analysis
- Real-time voice call scam detection
- Multi-language support (Hindi, Tamil, Kannada)
- Telecom API integration for SMS filtering

---

👥 Team

**Event:** National Level Hackathon | Criminal Investigation Track  
**Project Name:** PhishGuard AI  

---

<div align="center">
<b>🛡️ Detect. Alert. Protect.</b><br/>
Built to make the internet safer for everyone.
</div>
