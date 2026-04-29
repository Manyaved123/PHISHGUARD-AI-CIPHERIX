import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, classification_report
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

# Expanded dataset
data = [

    # phishing
    ["Urgent! Verify your KYC now or account blocked", 1],
    ["Click link now to claim free reward", 1],
    ["Your bank account suspended verify immediately", 1],
    ["Update PAN details now to avoid freeze", 1],
    ["OTP required now share immediately", 1],
    ["Congratulations winner click to claim cash", 1],
    ["Refund pending login now", 1],
    ["Courier failed pay shipping fee now", 1],
    ["Limited offer verify wallet details", 1],
    ["Security alert login now", 1],
    ["Dear customer account locked update password", 1],
    ["You won iphone click now", 1],

    # safe
    ["Meeting shifted to 4 PM tomorrow", 0],
    ["Lunch at 1 PM?", 0],
    ["Happy birthday have a nice day", 0],
    ["Project review on Monday", 0],
    ["See you in class tomorrow", 0],
    ["Call me when free", 0],
    ["Mom asked to buy milk", 0],
    ["Assignment submitted successfully", 0],
    ["Movie tonight?", 0],
    ["Train reaches at 8 PM", 0],
    ["Doctor appointment confirmed", 0],
    ["Thanks for your help", 0],
]

df = pd.DataFrame(data, columns=["text", "label"])

X = df["text"]
y = df["label"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            ngram_range=(1,2),
            stop_words="english"
        )
    ),
    (
        "clf",
        LogisticRegression(max_iter=1000)
    )
])

model.fit(X_train, y_train)

pred = model.predict(X_test)

print("Accuracy:", round(accuracy_score(y_test, pred) * 100, 2), "%")
print(classification_report(y_test, pred))

joblib.dump(model, "text_model_advanced.pkl")

print("Saved as text_model_advanced.pkl")