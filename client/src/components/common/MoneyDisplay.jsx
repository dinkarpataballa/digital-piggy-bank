export default function MoneyDisplay({ cents, className = '' }) {
  const dollars = (cents / 100).toFixed(2);
  return <span className={className}>${dollars}</span>;
}
