import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

# Sample training data
data = [
    ["Urgent! Verify your KYC now or account blocked", 1],
    ["Click here to claim reward money", 1],
    ["Your OTP expired. Login immediately", 1],
    ["Congratulations! You won free cashback", 1],
    ["Bank account suspended. Verify now", 1],
    ["Meeting moved to 4 PM tomorrow", 0],
    ["Lunch at 1 PM?", 0],
    ["Project review scheduled Monday", 0],
    ["Happy birthday have a great day", 0],
    ["See you in class tomorrow", 0],
    ["Can we talk later?", 0]
]

df = pd.DataFrame(data, columns=["text", "label"])

X = df["text"]
y = df["label"]

# Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# NLP Pipeline
model = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("clf", LogisticRegression())
])

# Train
model.fit(X_train, y_train)

# Predict
pred = model.predict(X_test)

print("Accuracy:", round(accuracy_score(y_test, pred) * 100, 2), "%")
print(classification_report(y_test, pred))

# Save model
joblib.dump(model, "text_model.pkl")

print("Model saved as text_model.pkl")