import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import os

def train_model_from_csv(csv_path="milk quality.csv"):
    if not os.path.exists(csv_path):
        print(f"Error: Target training file '{csv_path}' not found.")
        print("Please place your dataset CSV file inside the backend directory.")
        return False

    print(f"Loading dataset from {csv_path}...")
    df = pd.read_csv(csv_path)

    spc_columns = [col for col in df.columns if col.startswith('SPC')]
    
    feature_columns = ['Fat', 'Protein', 'Lactose', 'Solids', 'FrzPoint'] + spc_columns
    target_column = 'Ingredient'

    missing_cols = [col for col in feature_columns + [target_column] if col not in df.columns]
    if missing_cols:
        print("Error: Missing columns identified in CSV file structure.")
        print(f"Could not locate columns: {missing_cols[:5]} ... (Showing first 5 missing)")
        return False

    
    df = df.dropna(subset=feature_columns + [target_column])

    X = df[feature_columns]
    y = df[target_column]

    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print(f"Training Machine Learning Classifier on {len(X_train)} samples across {len(feature_columns)} data features...")
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Training Complete! Model Accuracy: {accuracy * 100:.2f}%")
    print("Detailed Classification Report:")
    print(classification_report(y_test, y_pred))

    
    output_model_path = "milk_adulteration_model.pkl"
    joblib.dump(model, output_model_path)
    
    
    joblib.dump(feature_columns, "model_features.pkl")
    
    print(f" Model files exported and saved successfully!")
    return True

if __name__ == "__main__":
    train_model_from_csv()