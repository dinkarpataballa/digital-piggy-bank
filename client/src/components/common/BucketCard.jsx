import MoneyDisplay from './MoneyDisplay.jsx';

const bucketStyles = {
  spend: { bg: 'bg-teal-50', border: 'border-teal-300', icon: '💰', label: 'Spend', text: 'text-teal-600' },
  save: { bg: 'bg-indigo-50', border: 'border-indigo-300', icon: '🏦', label: 'Save', text: 'text-indigo-600' },
  invest: { bg: 'bg-fuchsia-50', border: 'border-fuchsia-300', icon: '📈', label: 'Invest', text: 'text-fuchsia-600' },
};

export default function BucketCard({ bucket, onClick }) {
  const style = bucketStyles[bucket.type] || bucketStyles.spend;
  const isLocked = bucket.locked_until && new Date(bucket.locked_until) > new Date();

  return (
    <div
      onClick={onClick}
      className={`${style.bg} ${style.border} border-2 rounded-2xl p-4 cursor-pointer hover:shadow-md transition-shadow`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{style.icon}</span>
        {isLocked && <span className="text-xs bg-amber-200 text-amber-700 px-2 py-0.5 rounded-full font-medium">Locked</span>}
      </div>
      <p className={`text-sm font-medium ${style.text}`}>{style.label}</p>
      <MoneyDisplay cents={bucket.balance_cents} className={`text-2xl font-bold ${style.text}`} />
      {isLocked && (
        <p className="text-xs text-gray-500 mt-1">
          Until {new Date(bucket.locked_until).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}
