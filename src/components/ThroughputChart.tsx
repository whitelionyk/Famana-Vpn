interface ThroughputSample {
  down: number;
  up: number;
}

interface ThroughputChartProps {
  samples: ThroughputSample[];
  isConnected: boolean;
}

export function ThroughputChart({ samples, isConnected }: ThroughputChartProps) {
  const width = 420;
  const height = 88;
  const maxVal = 1100;

  const buildPath = (key: 'down' | 'up') => {
    if (samples.length === 0) return '';
    return samples
      .map((sample, index) => {
        const x = (index / Math.max(samples.length - 1, 1)) * width;
        const clamped = Math.min(Math.max(sample[key], 0), maxVal);
        const y = height - 8 - (clamped / maxVal) * (height - 18);
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const downPath = buildPath('down');
  const upPath = buildPath('up');
  const downArea = downPath ? `${downPath} L ${width} ${height} L 0 ${height} Z` : '';

  return (
    <div className="pt-4 border-t border-[#242b36]">
      <div className="flex items-center justify-between text-xs text-[#8b949e] mb-2">
        <span>Actividad de tráfico en tiempo real</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className={`w-2.5 h-0.5 ${isConnected ? 'bg-[#00e676]' : 'bg-[#485260]'}`} />
            Descarga
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className={`w-2.5 h-0.5 ${isConnected ? 'bg-[#ff6b00]' : 'bg-[#485260]'}`} />
            Subida
          </span>
        </div>
      </div>

      <div className="w-full h-[88px] rounded-lg bg-[#0d1117] border border-[#1f2630] overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="downFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isConnected ? '#00e676' : '#485260'} stopOpacity="0.24" />
              <stop offset="100%" stopColor={isConnected ? '#00e676' : '#485260'} stopOpacity="0" />
            </linearGradient>
          </defs>

          <line x1="0" y1={height * 0.33} x2={width} y2={height * 0.33} stroke="#1f2630" strokeWidth="1" />
          <line x1="0" y1={height * 0.66} x2={width} y2={height * 0.66} stroke="#1f2630" strokeWidth="1" />

          {downArea && <path d={downArea} fill="url(#downFill)" />}
          {downPath && (
            <path
              d={downPath}
              fill="none"
              stroke={isConnected ? '#00e676' : '#485260'}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {upPath && (
            <path
              d={upPath}
              fill="none"
              stroke={isConnected ? '#ff6b00' : '#353d49'}
              strokeWidth="1.75"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>
    </div>
  );
}
