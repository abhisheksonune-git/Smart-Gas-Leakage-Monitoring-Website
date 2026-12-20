import { GasStatus } from '../../types';

interface GasGaugeProps {
  value: number;
  max: number;
  warning: number;
  danger: number;
  size?: number;
}

function getColor(status: GasStatus) {
  if (status === 'danger') return '#ef4444';
  if (status === 'warning') return '#f97316';
  return '#22c55e';
}

function getGlowColor(status: GasStatus) {
  if (status === 'danger') return 'rgba(239,68,68,0.4)';
  if (status === 'warning') return 'rgba(249,115,22,0.4)';
  return 'rgba(34,197,94,0.3)';
}

export default function GasGauge({ value, max, warning, danger, size = 140 }: GasGaugeProps) {
  const status: GasStatus = value >= danger ? 'danger' : value >= warning ? 'warning' : 'normal';
  const clampedValue = Math.min(value, max);
  const percentage = clampedValue / max;

  const cx = size / 2;
  const cy = size / 2;
  const r = (size / 2) - 12;

  const startAngle = -210;
  const totalAngle = 240;
  const angle = startAngle + totalAngle * percentage;

  function polarToXY(angleDeg: number, radius: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  }

  function describeArc(startDeg: number, endDeg: number, radius: number) {
    const start = polarToXY(startDeg, radius);
    const end = polarToXY(endDeg, radius);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  }

  const color = getColor(status);
  const glowColor = getGlowColor(status);
  const strokeWidth = 10;

  const warnPct = warning / max;
  const dangPct = danger / max;
  const warnAngle = startAngle + totalAngle * warnPct;
  const dangAngle = startAngle + totalAngle * dangPct;

  const needleEnd = polarToXY(angle, r - 16);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      <defs>
        <filter id={`glow-${status}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d={describeArc(startAngle, startAngle + totalAngle, r)}
        fill="none"
        stroke="#1f2937"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      <path
        d={describeArc(startAngle, warnAngle, r)}
        fill="none"
        stroke="#22c55e"
        strokeWidth={strokeWidth - 2}
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d={describeArc(warnAngle, dangAngle, r)}
        fill="none"
        stroke="#f97316"
        strokeWidth={strokeWidth - 2}
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d={describeArc(dangAngle, startAngle + totalAngle, r)}
        fill="none"
        stroke="#ef4444"
        strokeWidth={strokeWidth - 2}
        strokeLinecap="round"
        opacity="0.6"
      />

      {percentage > 0 && (
        <path
          d={describeArc(startAngle, angle, r)}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          filter={`url(#glow-${status})`}
          style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}
        />
      )}

      <circle cx={cx} cy={cy} r={4} fill={color} style={{ filter: `drop-shadow(0 0 4px ${glowColor})` }} />
      <line
        x1={cx}
        y1={cy}
        x2={needleEnd.x}
        y2={needleEnd.y}
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 3px ${glowColor})` }}
      />
      <circle cx={cx} cy={cy} r={2} fill="#111827" />

      <text
        x={cx}
        y={cy + 18}
        textAnchor="middle"
        fill={color}
        fontSize={size * 0.14}
        fontWeight="700"
        fontFamily="monospace"
      >
        {value}
      </text>
      <text
        x={cx}
        y={cy + 30}
        textAnchor="middle"
        fill="#6b7280"
        fontSize={size * 0.07}
        fontFamily="sans-serif"
      >
        PPM
      </text>
    </svg>
  );
}
