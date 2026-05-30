import React, { useState } from "react";
import "../css/analysis.css";

function Analysis() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [supplierName, setSupplierName] = useState("");

  // Helper utility to parse the CSV file content into an object matching your ML headers
  const parseCSVFeatures = (fileText) => {
    const lines = fileText.split("\n");
    if (lines.length < 2) return null;

    // Clean headers and first data entry line
    const headers = lines[0].split(",").map((h) => h.trim());
    const values = lines[1].split(",").map((v) => v.trim());

    const metricsMap = {};
    headers.forEach((header, index) => {
      if (header && values[index] !== undefined) {
        // Try converting numeric metrics, otherwise keep raw value string if fallback occurs
        const numValue = parseFloat(values[index]);
        metricsMap[header] = isNaN(numValue) ? values[index] : numValue;
      }
    });

    return metricsMap;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === "text/csv" || droppedFile.name.endsWith(".csv") || droppedFile.name.endsWith(".txt"))) {
      setFile(droppedFile);
      setResult(null);
    } else {
      alert("Please upload a .csv or .txt file containing valid MIR spectral data rows.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a spectroscopic file first.");
      return;
    }

    setLoading(true);
    setResult(null);

    const reader = new FileReader();
    
    // Triggered when file has been fully read into memory
    reader.onload = async (event) => {
      try {
        const textContent = event.target.result;
        const parsedMetrics = parseCSVFeatures(textContent);

        if (!parsedMetrics || Object.keys(parsedMetrics).length === 0) {
          throw new Error("Unable to identify valid headers or matrix lines inside the document structure.");
        }

        // Construct payload required by FastAPI schemas
        const apiPayload = {
          supplier: supplierName.trim() || "Independent Node Collection",
          metrics: parsedMetrics
        };

        // HTTP POST handshake with your local live FastAPI uvicorn pipeline
        const response = await fetch("http://127.0.0.1:8000/api/v1/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(apiPayload),
        });

        if (!response.ok) {
          throw new Error("Machine learning core rejected feature array mapping thresholds.");
        }

        const jsonResult = await response.json();
        
        if (jsonResult.status === "success") {
          setResult(jsonResult.data);
        } else {
          throw new Error("Inference execution engine returned an unhandled failure state.");
        }

      } catch (err) {
        alert(`Analysis Error: ${err.message}`);
        setResult(null);
      } finally {
        setLoading(false);
      }
    };

    reader.onerror = () => {
      alert("Failed to read local data streams securely.");
      setLoading(false);
    };

    // Read the file object stream as text blocks
    reader.readAsText(file);
  };

  const resetAnalysis = () => {
    setFile(null);
    setResult(null);
    setLoading(false);
    setSupplierName("");
  };

  return (
    <div className="analysis-page">
      <div className="analysis-hero">
        <h1>Milk Sample Analysis</h1>
        <p>Upload MIR spectroscopy data to execute live classification via our machine learning model nodes.</p>
      </div>

      <div className="analysis-container">
        <form onSubmit={handleSubmit} className="upload-form">
          
          {/* Supplier tracking input element */}
          <div className="input-group" style={{ marginBottom: "1.5rem" }}>
            <label htmlFor="supplier" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#334155" }}>
              Supplier / Node Label
            </label>
            <input
              type="text"
              id="supplier"
              placeholder="e.g., Chambishi Dairy, Kitwe Farm..."
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              style={{
                width: "100%",
                padding: "0.75rem 1rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "0.95rem"
              }}
            />
          </div>

          <div
            className={`drop-zone ${dragActive ? "drag-active" : ""}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="fileInput"
              accept=".csv,.txt"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <label htmlFor="fileInput" className="file-label">
              {file ? file.name : "Click or drag & drop a spectrum data row .csv / .txt file"}
            </label>
            {file && (
              <button type="button" onClick={resetAnalysis} className="clear-btn">
                ✕ Clear
              </button>
            )}
          </div>

          <button type="submit" className="analyze-btn" disabled={loading || !file}>
            {loading ? "Processing Spectral Inference..." : "Start Machine Learning Analysis"}
          </button>
        </form>

        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Predicting classification thresholds across data dimensions...</p>
          </div>
        )}

        {result && (
          <div className={`result-card ${result.result === "Pass" ? "result-pass" : "result-fail"}`}>
            <h2>Detection Engine Diagnostics</h2>
            <div className="result-status">
              <span className="status-label">Safety Decision:</span>
              <span className={`status-value ${result.result.toLowerCase()}`}>{result.result}</span>
            </div>
            <div className="result-adulterant">
              <span className="status-label">Class Profile:</span>
              <span className="adulterant-value">{result.adulterant}</span>
            </div>
            <div className="result-confidence">
              <span className="status-label">Model Confidence:</span>
              <span className="confidence-value">{result.confidence}</span>
            </div>
            <div className="result-message" style={{ margin: "1.2rem 0", padding: "1rem", borderRadius: "8px", background: result.result === "Pass" ? "#f0fdf4" : "#fef2f2" }}>
              {result.message}
            </div>
            <button onClick={resetAnalysis} className="new-test-btn">Test Another Sample Array</button>
          </div>
        )}
      </div>

      <div className="info-section">
        <h3>Supported File Format Matrix</h3>
        <p>MIR spectroscopy profiles in tabular separation layouts. Rows must include data values representing the column attributes targeted during model processing training cycles.</p>
        <h3>Configured Classifier Classes</h3>
        <ul>
          <li>Raw / Unadulterated profiles</li>
          <li>Chemical Adulteration Profiles (Urea, Starch, Bicarbonate)</li>
          <li>Dilution Metrics (Water interference matrix lines)</li>
        </ul>
      </div>
    </div>
  );
}

export default Analysis;