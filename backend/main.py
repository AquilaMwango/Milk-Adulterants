from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
import os
import random
from datetime import datetime
import joblib

app = FastAPI(title="Food Adulteration Detection Engine")

# ===== 1. CORS CONFIGURATION (ALLOWS REACT HANDSHAKE) =====
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== 2. LIVE MONGO DB ENGINE CONNECTION =====
# Connects locally by default. If using MongoDB Atlas, replace with your cluster URI string.
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
    db = client["milk_analytics_db"]
    samples_collection = db["samples"]
    # Trigger a quick connection test
    client.server_info()
    print("🍃 MongoDB connection successfully established across data nodes.")
except Exception as e:
    print(f"❌ MongoDB initialization connection error: {e}")

# ===== 3. LOAD TRAINED MACHINE LEARNING CLASSIFIER =====
MODEL_PATH = "milk_adulteration_model.pkl"
FEATURES_PATH = "model_features.pkl"

model = None
expected_features = []

if os.path.exists(MODEL_PATH) and os.path.exists(FEATURES_PATH):
    try:
        model = joblib.load(MODEL_PATH)
        expected_features = joblib.load(FEATURES_PATH)
        print(f"🚀 ML Model active. Ready to process {len(expected_features)} spectral vectors.")
    except Exception as e:
        print(f"⚠️ Model mapping file read exception: {e}")
else:
    print("ℹ️ Prediction binaries missing. Operating in standalone simulation layer.")


class MLAnalysisRequest(BaseModel):
    supplier: str
    metrics: dict

# ===== 4. THE LIVE ENDPOINT: PROCESS INFERENCE & COMMIT TO MINGO =====
@app.post("/api/v1/analyze")
def analyze_milk_sample(request: MLAnalysisRequest):
    try:
        adulterated = "No"
        adulterant_type = "Raw Milk"
        confidence = 0.95

        # Execute Machine Learning prediction matrix if model is active
        if model is not None and expected_features:
            feature_vector = []
            for feature_name in expected_features:
                value = request.metrics.get(feature_name, 0.0)
                feature_vector.append(float(value))
            
            prediction = model.predict([feature_vector])[0]
            probabilities = model.predict_proba([feature_vector])[0]
            confidence = float(max(probabilities))
            
            adulterant_type = str(prediction)
            adulterated = "No" if "raw" in adulterant_type.lower() else "Yes"
        else:
            # Simulation Fallback if model binary is temporarily unlinked
            adulterant_type = "Raw Milk" if request.metrics.get("Fat", 4.0) > 3.5 else "Water"
            adulterated = "No" if adulterant_type == "Raw Milk" else "Yes"

        generated_id = f"RPT{random.randint(100, 999)}"
        test_cost = round(random.uniform(750.00, 900.00), 2)
        
        # Capture current time string in ISO format for timeline tracking charts
        scan_timestamp = datetime.utcnow().isoformat()

        # Build Document Schema for MongoDB
        db_document = {
            "sample_id": generated_id,
            "supplier": request.supplier,
            "date": scan_timestamp,  # Maps directly to React components
            "result": "Pass" if adulterated == "No" else "Fail",
            "adulterant": adulterant_type,
            "cost": test_cost,
            "metrics": request.metrics,
            "confidence_score": confidence
        }
        
        # Insert record directly into the MongoDB document block
        samples_collection.insert_one(db_document)

        return {
            "status": "success",
            "data": {
                "id": generated_id,
                "result": db_document["result"],
                "adulterant": adulterant_type,
                "confidence": f"{confidence * 100:.1f}%",
                "message": f"ML classification executed. Profile registered to: {adulterant_type}."
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database pipeline failure: {str(e)}")

# ===== 5. THE REPORTS ENDPOINT: READ ENTRIES FROM MONGO =====
@app.get("/api/v1/reports")
def get_historical_reports():
    try:
        # Fetch records out of MongoDB, sort them with newest dates first
        cursor = samples_collection.find({}, {"_id": 0}).sort("date", -1)
        reports_list = list(cursor)
        
        # Rename standard string parameters for frontend compatibility
        for record in reports_list:
            record["id"] = record.get("sample_id", "RPT000")
            
        return reports_list
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== 6. THE DASHBOARD ENDPOINT: AGGREGATE CHART CORES =====
@app.get("/api/v1/dashboard")
def get_dashboard_aggregates():
    try:
        cursor = list(samples_collection.find({}, {"_id": 0}))
        
        # Format the comparative bar chart array data points (Sample Composition)
        sample_dataset = []
        for r in cursor[:10]: # Limit to last 10 entries for UI visual spacing
            metrics = r.get("metrics", {})
            sample_dataset.append({
                "id": r.get("sample_id", "???"),
                "fat": float(metrics.get("Fat", 0.0)),
                "ph": float(metrics.get("pH", metrics.get("ph_level", 0.0)))
            })
            
        # Compute distribution aggregates for Pie Charts
        counts = {}
        for r in cursor:
            cls = r.get("adulterant", "Unknown")
            counts[cls] = counts.get(cls, 0) + 1
            
        colors = ["#2ecc71", "#0077b6", "#f39c12", "#9b59b6", "#e74c3c", "#34495e"]
        adulterant_breakdown = [
          {"name": k, "value": v, "color": colors[i % len(colors)]} for i, (k, v) in enumerate(counts.items())
        ]
        
        return {
            "sampleDataset": sample_dataset,
            "adulterantBreakdown": adulterant_breakdown
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))