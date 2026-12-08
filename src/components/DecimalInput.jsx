// Accepts only non-negative decimals: a minus sign or letters can never be typed or pasted.
export default function DecimalInput({ value, onChange, places = 2, ...props }) {
  const pattern = new RegExp(`^\\d*(\\.\\d{0,${places}})?$`);
  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(e) => pattern.test(e.target.value) && onChange(e.target.value)}
    />
  );
}
