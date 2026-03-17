import './HUDMetrics.css';

export function TelemetryPanel({ data }) {
  if (!data || !data.current) return null;
  const { current } = data;
  return (
    <div className="glass-panel p-2 p-md-4 flex-grow-1 modular-panel w-100">
      <h3 className="mb-3 mb-md-4 fs-6 text-secondary tracking-wide d-flex align-items-center gap-2 fw-light">
        <i className="bi bi-activity text-cyan"></i> TELEMETRÍA LOCAL
      </h3>
      <div className="row g-2 g-md-4">
        <MetricCell label="HUMEDAD" value={`${current.humidity}%`} icon="bi-droplet" />
        <MetricCell label="SENSACIÓN" value={`${Math.round(current.feelsLike)}°`} icon="bi-thermometer-half" />
        <MetricCell label="VIENTO" value={`${current.windSpeed} km/h`} icon="bi-wind" />
        <MetricCell label="INDICE UV" value={current.uvIndex} highlight={current.uvIndex > 5} icon="bi-brightness-high" />
      </div>
    </div>
  );
}

export function ForecastPanel({ data }) {
  if (!data || !data.forecast) return null;
  const { forecast } = data;
  return (
    <div className="glass-panel p-3 p-md-4 flex-grow-1 modular-panel w-100">
      <h3 className="mb-3 mb-md-4 fs-6 text-secondary tracking-wide d-flex align-items-center gap-2 fw-light">
        <i className="bi bi-calendar3 text-cyan"></i> PROYECCIÓN 72H
      </h3>
      <div className="timeline-container d-flex justify-content-between align-items-center mt-2">
        {forecast.daily.map((day, idx) => (
          <div key={idx} className="timeline-node text-center">
            <div className="day-label text-secondary mb-2">
              {new Date(day.date).toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase()}
            </div>
            <div className="forecast-theme mb-2 glow-text-small">{day.conditionTheme}</div>
            <div className="temp-range">
              <span className="text-white">{Math.round(day.maxTemp)}°</span>
              <span className="text-secondary ms-2">{Math.round(day.minTemp)}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoadingHUD() {
  return (
    <div className="hud-container d-flex flex-column h-100 justify-content-center align-items-center w-100">
      <div className="radar-loader"></div>
      <p className="mt-3 text-secondary" style={{ fontFamily: 'var(--font-display)' }}>Calibrando Sensores...</p>
    </div>
  );
}

function MetricCell({ label, value, highlight, icon }) {
  return (
    <div className="col-6">
      <div className="metric-cell p-2 p-md-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '14px' }}>
        <div className="metric-label text-secondary mb-2 d-flex align-items-center gap-2" style={{ fontSize: '0.65rem', letterSpacing: '2px' }}>
          {icon && <i className={`bi ${icon}`}></i>}
          <span>[{label}]</span>
        </div>
        <div className={`metric-value fs-4 fw-light mb-0 ${highlight ? 'text-primary text-cyan' : 'text-white'}`}>
          {value}
        </div>
      </div>
    </div>
  );
}
