export default function Field({ label, error, children, wide }) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      <span>{label}</span>
      {children}
      {error && <em className="error">{error}</em>}
    </label>
  );
}
