import './ConfidenceBar.css';

export default function ConfidenceBar({ value, label, color, showLabel = true }) {
  const barColor = color || (
    value >= 70 ? 'var(--color-primary-500)' :
    value >= 40 ? 'var(--color-accent-500)' :
    '#ef5350'
  );

  return (
    <div className="confidence-bar-wrapper">
      {showLabel && (
        <div className="confidence-bar-header">
          <span className="confidence-bar-label">{label}</span>
          <span className="confidence-bar-value" style={{ color: barColor }}>{value}%</span>
        </div>
      )}
      <div className="confidence-bar-track">
        <div
          className="confidence-bar-fill"
          style={{
            width: `${value}%`,
            background: `linear-gradient(90deg, ${barColor}, ${barColor}dd)`
          }}
        />
      </div>
    </div>
  );
}
