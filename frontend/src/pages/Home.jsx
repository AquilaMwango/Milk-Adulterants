// Home.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import "../css/home.css";

function Home() {
  const navigate = useNavigate();

  const [sampleDataset, setSampleDataset] = useState([]);
  const [adulterantBreakdown, setAdulterantBreakdown] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardMetrics = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("http://127.0.0.1:8000/api/v1/dashboard");
        if (!response.ok) throw new Error("Unable to establish sync connection with ML analytics engine.");
        const payload = await response.json();
        setSampleDataset(payload.sampleDataset || []);
        setAdulterantBreakdown(payload.adulterantBreakdown || []);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardMetrics();
  }, []);

  // ===== Compute KPI metrics =====
  const totalSamples = sampleDataset.length;
  const pureSamples = adulterantBreakdown.find(d => d.name === "Pure Milk")?.value || 0;
  const adulteratedSamples = totalSamples - pureSamples;
  const avgFat = totalSamples
    ? (sampleDataset.reduce((sum, s) => sum + (s.fat || 0), 0) / totalSamples).toFixed(2)
    : 0;
  const avgPH = totalSamples
    ? (sampleDataset.reduce((sum, s) => sum + (s.ph || 0), 0) / totalSamples).toFixed(2)
    : 0;

  // ===== Loading state =====
  if (isLoading) {
    return (
      <div className="home">
        <div className="loading-container">
          <div className="spinner" />
          <p>Polling data points from MongoDB analytics node...</p>
        </div>
      </div>
    );
  }

  // ===== Error state =====
  if (error) {
    return (
      <div className="home">
        <div className="error-card">
          <h3>Backend Core Disconnect</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry API Handshake</button>
        </div>
      </div>
    );
  }

  // ===== Main Dashboard =====
  return (
    <div className="home">
      {/* ---- Dashboard Header ---- */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Milk Adulteration Screening</h1>
          <span className="date-badge">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
        <div className="header-actions">
          <button className="btn-refresh" onClick={() => window.location.reload()}>
            <i className="icon-refresh">↻</i> Refresh
          </button>
          <button className="btn-primary" onClick={() => navigate("/analysis")}>
            Run New Analysis
          </button>
        </div>
      </header>

      {/* ---- KPI Cards ---- */}
      <div className="kpi-grid">
        <div className="kpi-card blue">
          <div className="kpi-label">Total Samples</div>
          <div className="kpi-value">{totalSamples}</div>
          <div className="kpi-trend">All scanned batches</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Pure Milk</div>
          <div className="kpi-value">{pureSamples}</div>
          <div className="kpi-trend">Unadulterated</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-label">Adulterated</div>
          <div className="kpi-value">{adulteratedSamples}</div>
          <div className="kpi-trend">Requires review</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-label">Avg Fat / pH</div>
          <div className="kpi-value">{avgFat}% / {avgPH}</div>
          <div className="kpi-trend">Composition baseline</div>
        </div>
      </div>

      {/* ---- Charts Section ---- */}
      <div className="dashboard-grid">
        {/* Pie Chart */}
        <div className="chart-card">
          <h2>Adulterant Distribution</h2>
          <p className="chart-subtitle">Proportion of pure vs. contaminated samples</p>
          <div className="chart-container">
            {adulterantBreakdown.length === 0 ? (
              <div className="no-data">No distribution profiles found.</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={adulterantBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {adulterantBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" layout="vertical" align="right" verticalAlign="middle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="chart-card">
          <h2>Composition Analysis</h2>
          <p className="chart-subtitle">Fat percentage and pH level per sample</p>
          <div className="chart-container">
            {sampleDataset.length === 0 ? (
              <div className="no-data">No compositional matrices recorded.</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sampleDataset} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="id" tick={{ fill: "#64748b" }} />
                  <YAxis tick={{ fill: "#64748b" }} />
                  <Tooltip />
                  <Legend verticalAlign="top" />
                  <Bar dataKey="fat" name="Fat %" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ph" name="pH Level" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ---- Recent Samples Table ---- */}
      <div className="table-card">
        <h2>Recent Scanned Samples</h2>
        <div className="table-responsive">
          <table className="samples-table">
            <thead>
              <tr>
                <th>Sample ID</th>
                <th>Fat %</th>
                <th>pH Level</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sampleDataset.length === 0 ? (
                <tr>
                  <td colSpan="4" className="no-data">No samples recorded yet.</td>
                </tr>
              ) : (
                sampleDataset.map((sample) => {
                  const isPure = pureSamples > 0 && sample.id <= pureSamples; // simplistic mapping; adjust as needed
                  return (
                    <tr key={sample.id}>
                      <td>{sample.id}</td>
                      <td>{sample.fat}%</td>
                      <td>{sample.ph}</td>
                      <td>
                        <span className={`badge ${isPure ? "pure" : "adulterated"}`}>
                          {isPure ? "Pure" : "Contaminated"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Home;