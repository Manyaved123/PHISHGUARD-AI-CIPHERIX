from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from similarity_scan import compare_with_references
import joblib

from image_match import analyze_image
from clip_scan import analyze_clip

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
url_model = joblib.load("live_url_model.pkl")
text_model = joblib.load("text_model_advanced.pkl")

# ---------------- REQUEST MODELS ----------------
class URLRequest(BaseModel):
    url: str


class TextRequest(BaseModel):
    text: str


@app.get("/")
def home():
    return {"message": "PhishGuard AI Advanced Hybrid Running"}


# ---------------- URL MODEL ----------------
def extract(url):
    url = url.lower()

    return [[
        len(url),
        url.count("."),
        url.count("-"),
        url.count("@"),
        1 if "login" in url else 0,
        1 if "verify" in url else 0,
        1 if "bank" in url else 0,
        1 if url.startswith("http://") else 0
    ]]


@app.post("/scan-url")
def scan_url(data: URLRequest):
    pred = url_model.predict(extract(data.url))[0]

    if pred == 1:
        return {
            "risk_score": 90,
            "verdict": "High Risk",
            "reasons": ["ML model detected phishing URL"]
        }

    return {
        "risk_score": 12,
        "verdict": "Low Risk",
        "reasons": ["URL appears safer"]
    }


# ---------------- TEXT MODEL ----------------
@app.post("/scan-text")
def scan_text(data: TextRequest):
    text = data.text.strip()

    pred = text_model.predict([text])[0]
    prob = text_model.predict_proba([text])[0]

    phishing_conf = round(float(prob[1]) * 100, 2)

    if pred == 1:
        verdict = "High Risk"
        score = max(75, int(phishing_conf))
        reasons = [
            "Advanced NLP model detected phishing intent",
            f"Confidence: {phishing_conf}%"
        ]
    else:
        verdict = "Low Risk"
        score = min(25, int(100 - phishing_conf))
        reasons = [
            "Message appears safer",
            f"Confidence: {round(100 - phishing_conf,2)}%"
        ]

    return {
        "risk_score": score,
        "verdict": verdict,
        "reasons": reasons
    }
# ---------------- IMAGE MODEL ----------------
@app.post("/scan-image")
async def scan_image(file: UploadFile = File(...)):
    file_path = file.filename

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    ocr = analyze_image(file_path)
    clip = analyze_clip(file_path)
    sim = compare_with_references(file_path)

    text_blob = " ".join(ocr["reasons"]).lower()
    matched = sim["matched_brand"].lower()
    sim_score = sim["similarity_score"]
    clip_score = clip["clip_score"]

    suspicious_words = [
        "login", "password", "verify", "otp",
        "bank", "payment", "reward",
        "account", "security code", "card number"
    ]

    suspicious_count = 0
    for word in suspicious_words:
        if word in text_blob:
            suspicious_count += 1

    trusted = ["google", "amazon", "paypal", "sbi", "hdfc"]

    official_match = False
    for brand in trusted:
        if brand in matched and sim_score >= 85:
            official_match = True
            break

    # FINAL STRAIGHT LOGIC
    if official_match and suspicious_count == 0:
        final_score = 15

    elif suspicious_count >= 3:
        final_score = 88

    elif suspicious_count >= 2:
        final_score = 78

    elif clip_score >= 60:
        final_score = 72

    elif suspicious_count >= 1:
        final_score = 65

    else:
        final_score = 45

    # Verdict
    if final_score >= 70:
        verdict = "High Risk"
    elif final_score >= 40:
        verdict = "Medium Risk"
    else:
        verdict = "Low Risk"

    reasons = []
    reasons.extend(ocr["reasons"])
    reasons.append(f"CLIP score: {clip_score}")
    reasons.append(f"Brand Match: {sim['matched_brand']}")
    reasons.append(f"Similarity Score: {sim_score}")

    if official_match:
        reasons.append("Trusted official page similarity found")
    else:
        reasons.append("No trusted official exact match")

    return {
        "risk_score": final_score,
        "verdict": verdict,
        "reasons": reasons
    }