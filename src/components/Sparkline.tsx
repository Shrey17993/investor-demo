import React from 'react';

interface SparklineProps {
  data: number[];
  color: string;
  width?: number | string;
  height?: number;
  strokeWidth?: number;
}

export function Sparkline({ data, color, width = '100%', height = 40, strokeWidth = 2 }: SparklineProps) {
  if (!data || data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  
  // Calculate points
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100; // percentage
    const y = 100 - ((val - min) / range) * 100; // percentage
    return `${x},${y}`;
  }).join(' ');

  const pathD = `M ${data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((val - min) / range) * 100;
    return `${x} ${y}`;
  }).join(' L ')}`;

  // Area under the curve
  const areaD = `${pathD} L 100 100 L 0 100 Z`;

  return (
    <div style={{ width, height, position: 'relative' }}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        
        {/* Fill */}
        <path d={areaD} fill={`url(#gradient-${color.replace('#', '')})`} />
        
        {/* Line */}
        <path 
          d={pathD} 
          fill="none" 
          stroke={color} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        
        {/* Data point dot on the last item */}
        {data.length > 0 && (
          <circle 
            cx="100" 
            cy={100 - ((data[data.length - 1] - min) / range) * 100} 
            r="3" 
            fill={color} 
            stroke="#08090a" 
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
    </div>
  );
}
