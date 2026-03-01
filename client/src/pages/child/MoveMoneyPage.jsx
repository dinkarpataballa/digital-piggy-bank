import { useState, useEffect } from 'react';
import { getMyBuckets, transfer } from '../../api/buckets.js';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const ALLOWED_TRANSFERS = [
  { from: 'spend', to: 'save', label: 'Spend → Save' },
  { from: 'save', to: 'spend', label: 'Save → Spend' },
  { from: 'save', to: 'invest', label: 'Save → Invest' },
  { from: 'invest', to: 'save', label: 'Invest → Save' },
];

export default function MoveMoneyPage() {
  const [buckets, setBuckets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransfer, setSelectedTransfer] = useState(0);
  const [amount, setAmount] = useState('');
  const [transferring, setTransferring] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const load = () => {
    getMyBuckets()
      .then(setBuckets)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const getBucketBalance = (type) => {
    const b = buckets.find((b) => b.type === type);
    return b?.balance_cents || 0;
  };

  const current = ALLOWED_TRANSFERS[selectedTransfer];
  const maxAmount = getBucketBalance(current.from);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setTransferring(true);
    try {
      const amountCents = Math.round(parseFloat(amount) * 100);
      const updated = await transfer({
        fromBucket: current.from,
        toBucket: current.to,
        amountCents,
      });
      setBuckets(updated);
      setAmount('');
      setMessage({ text: 'Transfer complete!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.response?.data?.error || 'Transfer failed', type: 'error' });
    } finally {
      setTransferring(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-700 mb-4">Move Money</h1>

      {message.text && (
        <div className={`p-3 rounded-2xl text-sm mb-4 ${
          message.type === 'success' ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-500'
        }`}>
          {message.text}
        </div>
      )}

      {/* Transfer type selector */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        {ALLOWED_TRANSFERS.map((t, i) => (
          <button
            key={i}
            onClick={() => { setSelectedTransfer(i); setAmount(''); }}
            className={`p-3 rounded-2xl text-sm font-medium transition-all ${
              selectedTransfer === i
                ? 'bg-pink-500 text-white shadow-md'
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-pink-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Balance display */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-4">
        <div className="flex justify-between items-center">
          <div className="text-center flex-1">
            <p className="text-xs text-gray-400 capitalize">{current.from}</p>
            <MoneyDisplay cents={getBucketBalance(current.from)} className="text-lg font-bold text-gray-700" />
          </div>
          <span className="text-2xl text-pink-300 px-4">→</span>
          <div className="text-center flex-1">
            <p className="text-xs text-gray-400 capitalize">{current.to}</p>
            <MoneyDisplay cents={getBucketBalance(current.to)} className="text-lg font-bold text-gray-700" />
          </div>
        </div>
      </div>

      {/* Amount slider + input */}
      <form onSubmit={handleTransfer} className="bg-white rounded-2xl p-4 border border-gray-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max={(maxAmount / 100).toFixed(2)}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full text-center text-3xl font-bold border-b-2 border-pink-300 py-2 outline-none focus:border-pink-500 bg-transparent"
            required
          />
        </div>

        <input
          type="range"
          min="0"
          max={maxAmount}
          value={Math.round((parseFloat(amount) || 0) * 100)}
          onChange={(e) => setAmount((parseInt(e.target.value) / 100).toFixed(2))}
          className="w-full accent-pink-500"
        />

        <div className="flex justify-between text-xs text-gray-400">
          <span>$0</span>
          <button
            type="button"
            onClick={() => setAmount((maxAmount / 100).toFixed(2))}
            className="text-pink-500 hover:underline font-medium"
          >
            Max: <MoneyDisplay cents={maxAmount} />
          </button>
        </div>

        <button
          type="submit"
          disabled={transferring || !amount || parseFloat(amount) <= 0}
          className="w-full bg-pink-500 text-white py-3 rounded-2xl font-medium hover:bg-pink-600 disabled:opacity-50 transition-colors"
        >
          {transferring ? 'Moving...' : 'Move Money'}
        </button>
      </form>
    </div>
  );
}
