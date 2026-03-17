import { useState } from 'react';
import { useWeatherSync } from './hooks/useWeatherSync';
import BackgroundVideoManager from './components/BackgroundVideoManager';
import HeroCard from './components/HeroCard';
import { TelemetryPanel, ForecastPanel, LoadingHUD } from './components/HUDMetrics';
import SVGHistoryChart from './components/SVGHistoryChart';
import './index.css';

function App() {
  const { data, loading, error, locationName, syncByIP, syncByCity, performSync } = useWeatherSync();
  const [methodSelected, setMethodSelected] = useState(false);
  const [cityInput, setCityInput] = useState('');

  const handleSelectIP = () => {
    setMethodSelected(true);
    syncByIP();
  };

  const handleSearchCity = (e) => {
    e.preventDefault();
    if (cityInput.trim()) {
      setMethodSelected(true);
      syncByCity(cityInput.trim());
    }
  };

  const conditionTheme = data?.current?.conditionTheme || 'UNKNOWN';
  const temperature = data?.current?.temperature || 0;
  const rawCondition = data?.current?.conditionTheme || 'BUSCANDO_SENAL';
  const trendData = data?.forecast?.daily?.map(day => day.maxTemp) || [10, 15, 20];

  return (
    <div className="app-container position-relative w-100 overflow-hidden d-flex flex-column" style={{ height: '100dvh', maxHeight: '100dvh' }}>
      
      <BackgroundVideoManager conditionTheme={conditionTheme} />

      <div className="position-relative w-100 h-100 p-2 p-md-3 d-flex flex-column" style={{ zIndex: 10, flex: 1, overflow: 'hidden' }}>
        
        <div className="d-flex justify-content-between align-items-center mb-2 mb-md-3 glass-panel px-3 py-2 header-panel" style={{ borderRadius: '40px', flexShrink: 0 }}>
          <div className="d-flex align-items-center gap-2 gap-md-3">
            <div style={{ width: '10px', height: '10px', backgroundColor: 'var(--color-accent)', borderRadius: '50%', boxShadow: '0 0 10px var(--color-accent)' }}></div>
            <span className="text-white fw-bold d-none d-sm-inline" style={{ fontFamily: 'var(--font-display)', letterSpacing: '2px', textShadow: '0 0 10px rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
              ATMOSPHERE ENGINE v2.0
            </span>
            <span className="text-white fw-bold d-inline d-sm-none" style={{ fontFamily: 'var(--font-display)', letterSpacing: '1px', fontSize: '0.8rem' }}>
              ATMOSPHERE
            </span>
          </div>
          {methodSelected && (
            <button 
              className="btn btn-outline-info rounded-pill px-3 py-1 px-md-4 py-md-2 text-white fw-bold header-btn d-flex align-items-center gap-2"
              onClick={performSync}
              disabled={loading}
              style={{ fontSize: '0.75rem', letterSpacing: '1px', border: '1px solid var(--color-accent)', boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)' }}
            >
              <i className="bi bi-arrow-repeat"></i>
              <span className="d-none d-md-inline">{loading ? 'SINCRONIZANDO...' : 'RE-SINCRONIZAR'}</span>
            </button>
          )}
        </div>

        {error && (
          <div className="alert alert-danger glass-panel text-danger border-danger mb-2" role="alert" style={{ flexShrink: 0, padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            [ERROR] {error}
          </div>
        )}

        {!methodSelected && !loading && (
          <div className="d-flex flex-column justify-content-center align-items-center flex-grow-1 w-100 p-2">
            <div className="glass-panel p-4 p-md-5 d-flex flex-column gap-3 gap-md-4 w-100" style={{ maxWidth: '450px' }}>
              <h2 className="text-center mb-1" style={{ fontFamily: 'var(--font-display)', letterSpacing: '2px', fontSize: '1.5rem' }}>CALIBRAR SENSOR</h2>
              <p className="text-center text-secondary mb-3" style={{ fontSize: '0.9rem' }}>Seleccione método de triangulación.</p>
              
              <button className="btn btn-primary d-flex align-items-center justify-content-center gap-2 py-2 py-md-3 fw-bold" onClick={handleSelectIP} style={{ background: 'var(--color-accent)', color: '#000', border: 'none', boxShadow: '0 0 15px var(--color-accent)', fontSize: '0.9rem' }}>
                <i className="bi bi-crosshair"></i> UBICACIÓN ACTUAL
              </button>
              
              <div className="position-relative mt-2 mb-2">
                <hr className="text-secondary opacity-50 m-0" />
                <span className="position-absolute top-50 start-50 translate-middle px-3 text-secondary" style={{ background: 'rgba(25, 30, 40, 0.9)', fontSize: '0.8rem' }}>O BUSCAR LUGAR</span>
              </div>

              <form onSubmit={handleSearchCity} className="d-flex flex-column gap-2 mt-2">
                <div className="input-group shadow-sm">
                  <span className="input-group-text glass-input-group-text"><i className="bi bi-search"></i></span>
                  <input 
                    type="text" 
                    className="form-control glass-input w-100" 
                    placeholder="Escriba ciudad y país (Ej. Lima, Perú)" 
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    style={{ fontSize: '0.9rem' }}
                  />
                </div>
                <button type="submit" className="btn btn-outline-info text-white fw-bold w-100 mt-1" style={{ fontSize: '0.85rem' }}>
                  CONECTAR SENSOR REMOTO
                </button>
              </form>
            </div>
          </div>
        )}

        {(methodSelected || loading) && (
          <div className="row flex-grow-1 align-items-stretch content-row m-0" style={{ gap: '0.5rem', overflow: 'hidden' }}>
            
            <div className="col-12 col-md-6 d-flex flex-column gap-2 hero-col p-1" style={{ flex: '1 1 0', minHeight: 0 }}>
              <HeroCard 
                temperature={temperature} 
                location={locationName} 
                condition={rawCondition}
                loading={loading}
              />
              {loading ? <LoadingHUD /> : <TelemetryPanel data={data} />}
            </div>

            <div className="col-12 col-md-6 p-1 d-flex flex-column gap-2 side-col" style={{ flex: '1 1 0', minHeight: 0 }}>
              {loading ? <LoadingHUD /> : <ForecastPanel data={data} />}
              
              <div className="glass-panel p-2 d-flex flex-column justify-content-center flex-grow-1 chart-panel" style={{ minHeight: 0 }}>
                 <SVGHistoryChart dataPoints={trendData} />
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
