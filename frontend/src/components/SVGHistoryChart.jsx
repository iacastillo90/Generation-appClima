import React, { useMemo } from 'react';
import './SVGHistoryChart.css';

export default function SVGHistoryChart({ dataPoints = [] }) {
  // Configuración del canvas SVG
  const width = 300;
  const height = 120;
  const padding = 20;

  // Cálculos matemáticos puros para el path
  const pathData = useMemo(() => {
    if (!dataPoints || dataPoints.length < 2) return '';

    // Encontrar min y max para escalar el gráfico
    const maxTemp = Math.max(...dataPoints);
    const minTemp = Math.min(...dataPoints);
    const range = maxTemp - minTemp || 1; // Evitar división por cero

    const points = dataPoints.map((temp, index) => {
      // Calcular X equidistante
      const x = padding + (index * (width - padding * 2)) / (dataPoints.length - 1);
      // Calcular Y invertido (SVG Y crece hacia abajo)
      const y = height - padding - ((temp - minTemp) / range) * (height - padding * 2);
      return `${x},${y}`;
    });

    // Construir línea principal suave (Bezier aproximado usando Catmull-Rom si se quisiera,
    // pero para minimalismo Sci-Fi usaremos líneas rectas filosas `L`)
    const linePath = `M ${points[0]} ${points.slice(1).map(p => `L ${p}`).join(' ')}`;
    
    // Construir el área debajo para el gradiente
    const firstPointX = points[0].split(',')[0];
    const lastPointX = points[points.length - 1].split(',')[0];
    const areaPath = `${linePath} L ${lastPointX},${height} L ${firstPointX},${height} Z`;

    return { linePath, areaPath, points };
  }, [dataPoints, width, height, padding]);

  if (!dataPoints || dataPoints.length < 2) {
    return <div className="text-secondary small">Datos históricos insuficientes.</div>;
  }

  return (
    <div className="svg-chart-container position-relative mt-2 mt-md-4">
      <h4 className="text-secondary mb-2 mb-md-3" style={{ fontSize: '0.65rem', letterSpacing: '2px' }}>
        [ TENDENCIA TÉRMICA ]
      </h4>
      
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        className="w-100" 
        style={{ overflow: 'visible' }}
      >
        <defs>
          {/* Glow filter para efecto neón */}
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          
          {/* Gradiente para el área base inferior */}
          <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Eje Base sutil */}
        <line x1={padding} y1={height - padding/2} x2={width - padding} y2={height - padding/2} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* Área Sombreada */}
        <path 
          d={pathData.areaPath} 
          fill="url(#area-gradient)" 
          className="chart-area"
        />

        {/* Línea Principal Brillante */}
        <path 
          d={pathData.linePath} 
          fill="none" 
          stroke="var(--color-accent)" 
          strokeWidth="2"
          filter="url(#neon-glow)"
          className="chart-line"
        />

        {/* Nodos interactivos/Brillos */}
        {pathData.points.map((p, i) => {
          const [cx, cy] = p.split(',');
          return (
            <g key={i} className="chart-node">
              <circle cx={cx} cy={cy} r="3" fill="var(--color-bg-base)" stroke="var(--color-accent)" strokeWidth="1.5" />
              <text x={cx} y={cy - 10} fill="white" fontSize="9" textAnchor="middle" className="node-text">
                {Math.round(dataPoints[i])}°
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
