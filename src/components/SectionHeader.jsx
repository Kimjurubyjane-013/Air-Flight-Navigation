export default function SectionHeader({ text, accentColor }) {
  return (
    <div className="section-header">
      <div
        className="section-header__bar"
        style={{ background: accentColor }}
      />
      <div className="section-header__label">{text}</div>
    </div>
  );
}
