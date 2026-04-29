import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib

# Load dataset
df = pd.read_csv("datasets/url_data.csv")

print("Columns in dataset:")
print(df.columns)

# Keep only numeric columns
X = df.select_dtypes(include=["int64", "float64"])

# Last column assumed target
y = df.iloc[:, -1]

# Train test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Predict
pred = model.predict(X_test)

# Metrics
acc = accuracy_score(y_test, pred)

print("\nAccuracy:", round(acc * 100, 2), "%")
print("\nReport:\n", classification_report(y_test, pred))

# Save model
joblib.dump(model, "url_model.pkl")

print("\nModel saved as url_model.pkl")