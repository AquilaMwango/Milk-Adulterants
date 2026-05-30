import React, { useState, useEffect } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import "../css/reports.css";

function Reports() {
  // ===== REACT STATE MANAGEMENT =====
  const [reports, setReports] = useState([]);
  const [timelineTrendData, setTimelineTrendData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "date", direction: "desc" });

  // ===== LIVE API DATA FETCH =====
  useEffect(() => {
    const fetchReportsData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch("http://127.0.0.1:8000/api/v1/reports");
        
        if (!response.ok) {
          throw new Error("Could not fetch log telemetry streams from MongoDB backend.");
        }
        
        const data = await response.json();
        setReports(data);
        
        // Dynamic engineering of Area Chart points based on incoming historical data records
        generateTimelineTrends(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReportsData();
  }, []);

  // Helper utility to sort records chronologically and compute running baseline aggregates
  const generateTimelineTrends = (rawReports) => {
    if (!rawReports || rawReports.length === 0) return;

    // Clone and reverse array order to process from oldest dates forward
    const chronologicalRecords = [...rawReports].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let scansRunningSum = 0;
    let failuresRunningSum = 0;
    const computedTrendGrid = [];

    chronologicalRecords.forEach((item) => {
      scansRunningSum += 1;
      if (item.result === "Fail") {
        failuresRunningSum += 1;
      }
      
      // Extract month-day (MM-DD) layout string formatting for standard XAxis tracking tick lines
      const simpleDate = item.date ? item.date.substring(5, 10) : "unknown";

      computedTrendGrid.push({
        date: simpleDate,
        Scans: scansRunningSum,
        Failures: failuresRunningSum
      });
    });

    setTimelineTrendData(computedTrendGrid);
  };

  // ===== CORE STATISTICAL MATHEMATICS =====
  const totalScans = reports.length;
  const failureCount = reports.filter(r => r.result === "Fail").length;
  const failPercentage = totalScans > 0 ? ((failureCount / totalScans) * 100).toFixed(0) : 0;
  const averageCost = totalScans > 0 ? reports.reduce((sum, r) => sum + r.cost, 0) / totalScans : 0;

  // ===== FILTER & DATA TABLE INTERACTIVE FUNCTIONS =====
  const filteredReports = reports.filter(
    (report) =>
      report.supplier.toLowerCase().includes(search.toLowerCase()) ||
      report.id.toLowerCase().includes(search.toLowerCase()) ||
      report.adulterant.toLowerCase().includes(search.toLowerCase())
  );

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedReports = [...filteredReports].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === "asc" ? 1 : -1;
    }
    return 0;
  });

  const getCostSimilarity = (cost) => {
    const diff = Math.abs(cost - averageCost);
    if (diff <= 40) return "similar";
    if (diff <= 100) return "slightly-different";
    return "different";
  };

  // ===== RENDER VIEW STATE 1: LOADING TIMELINE =====
  if (isLoading) {
    return (
      <div className="reports-page" style={{ padding: "4rem 2rem", textAlign: "center", color: "#64748b" }}>
        <p>Loading analytical registry datastore matrices...</p>
      </div>
    );
  }

  // ===== RENDER VIEW STATE 2: ERROR GATEWAY DISCONNECT =====
  if (error) {
    return (
      <div className="reports-page" style={{ padding: "2rem" }}>
        <div style={{ background: "#fef2f2", color: "#991b1b", padding: "1.5rem", borderRadius: "8px", border: "1px solid #fca5a5" }}>
          <h4>Data Synchronization Failure</h4>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // ===== RENDER VIEW STATE 3: LIVE RECHARTS COMPONENT GRID =====
  return (
    <div className="reports-page">
      {/* ===== HERO POSTER BANNER ===== */}
      <div className="reports-header">
        <h1>Laboratory Information Logs</h1>
        <p>Historical Analysis Reports & Operational Cost Tracking</p>
      </div>

      {/* ===== STAT POSTER WIDGETS ===== */}
      <section className="poster-stats-grid">
        <div className="poster-card metric-blue">
          <span className="poster-label">Total Batches Scanned</span>
          <h2 className="poster-value">{totalScans}</h2>
          <p className="poster-subtext">Across active Copperbelt test nodes</p>
        </div>
        <div className="poster-card metric-red">
          <span className="poster-label">Contamination Rate</span>
          <h2 className="poster-value">{failPercentage}%</h2>
          <p className="poster-subtext">{failureCount} samples flag-tagged "Fail"</p>
        </div>
        <div className="poster-card metric-gold">
          <span className="poster-label">Mean Analysis Cost</span>
          <h2 className="poster-value">ZMW {averageCost.toFixed(0)}</h2>
          <p className="poster-subtext">Operating threshold baseline limit</p>
        </div>
      </section>

      {/* ===== ANALYTICS CHARTS SPLIT ===== */}
      <section className="reports-charts-grid">
        {/* Chart 1: Historical Timeline Accumulation */}
        <div className="analytics-card">
          <div className="card-titles">
            <h3>Screening Timeline Trend</h3>
            <p>Accumulated testing volume matching failure progression parameters</p>
          </div>
          <div className="chart-wrapper">
            {timelineTrendData.length === 0 ? (
              <p style={{ textAlign: "center", padding: "4rem 0", color: "#94a3b8" }}>No timeline intervals available.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={timelineTrendData} margin={{ left: -20, right: 10, top: 10 }}>
                  <defs>
                    <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0077b6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0077b6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36} />
                  <Area type="monotone" dataKey="Scans" name="Total Scans" stroke="#0077b6" strokeWidth={2} fillOpacity={1} fill="url(#colorScans)" />
                  <Area type="monotone" dataKey="Failures" name="Adulterated" stroke="#ef4444" strokeWidth={2} fill="none" strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Cost Breakdowns */}
        <div className="analytics-card">
          <div className="card-titles">
            <h3>Operational Costs Per Node</h3>
            <p>Financial variances grouped by laboratory execution charges</p>
          </div>
          <div className="chart-wrapper">
            {reports.length === 0 ? (
              <p style={{ textAlign: "center", padding: "4rem 0", color: "#94a3b8" }}>No financial dimensions tracked.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={reports} margin={{ left: -10, right: 10, top: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="supplier" stroke="#64748b" style={{ fontSize: '11px' }} />
                  <YAxis domain={[0, 'auto']} stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip />
                  <Bar dataKey="cost" name="Cost (ZMW)" fill="#f4a261" radius={[4, 4, 0, 0]} maxBarSize={35} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* ===== FILTER & DATA TABLE LOG ===== */}
      <section className="log-management-section">
        <div className="log-controls-header">
          <h3>Detailed Analytical Records</h3>
          <div className="search-box-wrapper">
            <input
              type="text"
              placeholder="Filter logs by ID, supplier, or chemical entity..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="reports-table-container">
          <table className="reports-table">
            <thead>
              <tr>
                <th onClick={() => requestSort("id")}>ID {sortConfig.key === "id" && (sortConfig.direction === "asc" ? "↑" : "↓")}</th>
                <th onClick={() => requestSort("supplier")}>Supplier {sortConfig.key === "supplier" && (sortConfig.direction === "asc" ? "↑" : "↓")}</th>
                <th onClick={() => requestSort("date")}>Date {sortConfig.key === "date" && (sortConfig.direction === "asc" ? "↑" : "↓")}</th>
                <th onClick={() => requestSort("result")}>Status {sortConfig.key === "result" && (sortConfig.direction === "asc" ? "↑" : "↓")}</th>
                <th>Adulterant</th>
                <th onClick={() => requestSort("cost")}>Cost {sortConfig.key === "cost" && (sortConfig.direction === "asc" ? "↑" : "↓")}</th>
                <th>Deviation</th>
              </tr>
            </thead>
            <tbody>
              {sortedReports.map((report) => (
                <tr key={report.id}>
                  <td className="bold-id">{report.id}</td>
                  <td>{report.supplier}</td>
                  <td className="text-muted">{report.date ? report.date.substring(0, 10) : ""}</td>
                  <td>
                    <span className={report.result === "Pass" ? "status pass" : "status fail"}>
                      {report.result}
                    </span>
                  </td>
                  <td><code className="chem-tag">{report.adulterant}</code></td>
                  <td className="bold-cost">K{report.cost.toFixed(2)}</td>
                  <td>
                    <span className={`similarity ${getCostSimilarity(report.cost)}`}>
                      {getCostSimilarity(report.cost).replace('-', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sortedReports.length === 0 && (
            <div className="no-results">Zero records match current filter attributes.</div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Reports;