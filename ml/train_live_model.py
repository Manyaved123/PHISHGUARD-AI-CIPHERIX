import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

# Training data (custom URLs)
data = [
    ["http://bank-login-verify.com", 1],
    ["http://secure-kyc-update.net", 1],
    ["http://paypal-login-check.xyz", 1],
    ["http://verify-bank-account.com", 1],
    ["http://free-reward-offer.net", 1],
    ["https://google.com", 0],
    ["https://openai.com", 0],
    ["https://wikipedia.org", 0],
    ["https://github.com", 0],
    ["https://microsoft.com", 0],
    ["https://amazon.in", 0],
]

df = pd.DataFrame(data, columns=["url", "label"])

# Feature extraction
def extract(url):
    url = url.lower()

    return [
        len(url),
        url.count("."),
        url.count("-"),
        url.count("@"),
        1 if "login" in url else 0,
        1 if "verify" in url else 0,
        1 if "bank" in url else 0,
        1 if url.startswith("http://") else 0
    ]

X = df["url"].apply(extract).tolist()
y = df["label"]

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Predict
pred = model.predict(X_test)

print("Accuracy:", round(accuracy_score(y_test, pred) * 100, 2), "%")
print(classification_report(y_test, pred))

# Save
joblib.dump(model, "live_url_model.pkl")

print("Model saved as live_url_model.pkl")