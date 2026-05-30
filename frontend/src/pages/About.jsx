import "../css/about.css";  // optional – create this file for custom styles

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>Food Adulteration Detection System (FADS)</h1>
        <p>
          AI‑powered laboratory information management system for real‑time
          milk adulteration detection using MIR spectroscopy.
        </p>
      </section>

      <section className="about-section">
        <h2>System Overview</h2>
        <p>
          FADS is an intelligent platform designed to automate the detection
          of harmful adulterants in milk. It integrates spectroscopic hardware,
          machine learning models, and digital reporting tools to provide fast,
          accurate, and traceable laboratory analysis.
        </p>
      </section>

      <section className="about-section">
        <h2>Guiding Principles</h2>
        <ul>
          <li><strong>Accuracy</strong> – reliable detection of adulterants</li>
          <li><strong>Automation</strong> – minimal human intervention</li>
          <li><strong>Traceability</strong> – full historical test records</li>
          <li><strong>Scalability</strong> – extendable to other food products</li>
          <li><strong>Security</strong> – protection against data tampering</li>
        </ul>
      </section>

      <section className="about-section">
        <h2>System Architecture</h2>
        <p>
          The system follows a four‑layer architecture that separates hardware
          interaction, AI processing, data storage, and user interface.
        </p>
        <div className="arch-grid">
          <div className="arch-card">
            <h3>1. Hardware Interface Layer</h3>
            <p>Communicates with MIR spectrometer to capture raw spectral data.</p>
          </div>
          <div className="arch-card">
            <h3>2. Data Processing & AI Layer</h3>
            <p>
              Preprocesses data, extracts features, and applies machine learning
              (TensorFlow / PyTorch) to detect adulterants.
            </p>
          </div>
          <div className="arch-card">
            <h3>3. Data Management Layer</h3>
            <p>
              Stores samples, spectral data, test results, user accounts, and
              audit logs using MongoDB.
            </p>
          </div>
          <div className="arch-card">
            <h3>4. Application Layer</h3>
            <p>
              React.js frontend that provides sample registration, result
              viewing, and automated report generation.
            </p>
          </div>
        </div>
      </section>

      <section className="about-section">
        <h2>Key Functional Features</h2>
        <ul>
          <li>Sample registration and tracking</li>
          <li>Automated spectral data acquisition</li>
          <li>Data preprocessing (noise removal, normalisation)</li>
          <li>Machine‑learning based adulterant classification</li>
          <li>Secure result storage and audit logging</li>
          <li>PDF / Excel report generation</li>
          <li>Real‑time quality dashboards</li>
        </ul>
      </section>

      <section className="about-section">
        <h2>External Entities</h2>
        <p>
          The system interacts with three main external entities to ensure
          complete traceability from sample to report:
        </p>
        <ul>
          <li><strong>Laboratory Technician</strong> – registers samples, initiates tests, reviews results</li>
          <li><strong>MIR Spectrometer</strong> – provides raw spectral data</li>
          <li><strong>Dairy Supplier</strong> – source of milk samples (farm, collection centre, cooperative)</li>
        </ul>
      </section>

      <section className="about-section">
        <h2>Data Management</h2>
        <p>
          All data is stored in a structured MongoDB database with clear
          relationships between <strong>User</strong>, <strong>Supplier</strong>,
          <strong>Sample</strong>, <strong>SpectralData</strong>, <strong>TestResult</strong>,
          and <strong>Report</strong>. This design enables full historical
          traceability and supports long‑term milk quality trend analysis.
        </p>
      </section>

      <section className="about-section">
        <h2>Non‑Functional Requirements</h2>
        <ul>
          <li>High detection accuracy</li>
          <li>Fast processing of laboratory data</li>
          <li>Secure storage of sensitive information</li>
          <li>User‑friendly interface for technicians</li>
          <li>Reliability and fault tolerance</li>
        </ul>
      </section>

      <footer className="about-footer">
        <p>
          © 2025 Food Adulteration Detection System – designed for small
          laboratories and dairy cooperatives to improve food safety.
        </p>
      </footer>
    </div>
  );
}

export default About;