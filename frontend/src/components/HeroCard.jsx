import './HeroCard.css';

export default function HeroCard({ temperature, location, condition, loading }) {
  return (
    <div className="glass-panel p-5 h-100 d-flex flex-column justify-content-center hero-card">
      <div className="location-badge mb-4">
        <div className="pulse-dot"></div>
        <h2 className="text-secondary text-uppercase mb-0 fs-6 fw-light flex-grow-1" style={{ letterSpacing: '2px' }}>
          <i className="bi bi-geo-alt-fill me-2 text-cyan"></i>
          {`[{ ${location.toUpperCase()} }]`}
        </h2>
      </div>

      <div className="temp-display position-relative">
        <h1 className="display-1 fw-bold mb-0">
          {loading ? '--' : Math.round(temperature)}
          <span className="degree-symbol">°C</span>
        </h1>
        {loading && <div className="scramble-overlay">Sincronizando...</div>}
      </div>

      <div className="condition-status mt-3">
        <p className="fs-6 fw-lighter text-primary text-cyan glow-text mb-0" style={{ letterSpacing: '3px' }}>
          <i className="bi bi-cloud-haze2 me-2"></i>ESTADO: {loading ? 'CALCULANDO' : condition}
        </p>
      </div>
    </div>
  );
}
