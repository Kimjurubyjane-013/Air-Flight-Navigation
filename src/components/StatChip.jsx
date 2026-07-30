export default function StatChip({ label, value, accentColor }) {
  return (
    <div className="stat-chip">
      <div className="stat-chip__value" style={{ color: accentColor }}>
        {value}
      </div>
      <div className="stat-chip__label">{label}</div>
    </div>
  );
}
