import { useState, useEffect } from 'react';
import { getMyBuckets } from '../../api/buckets.js';
import { spend } from '../../api/transactions.js';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function SpendPage() {
  const [buckets, setBuckets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [spending, setSpending] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const load = () => {
    getMyBuckets()
      .then(setBuckets)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const spendBucket = buckets.find((b) => b.type === 'spend');
  const spendBalance = spendBucket?.balance_cents || 0;

  const handleSpend = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setSpending(true);
    try {
      const amountCents = Math.round(parseFloat(amount) * 100);
      const updated = await spend({ amountCents, note: note || undefined });
      setBuckets(updated);
      setAmount('');
      setNote('');
      setMessage({ text: 'Purchase recorded!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.response?.data?.error || 'Spending failed', type: 'error' });
    } finally {
      setSpending(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-700 mb-4">Spend</h1>

      {message.text && (
        <div className={`p-3 rounded-2xl text-sm mb-4 ${
          message.type === 'success' ? 'bg-teal-50 text-teal-600' : 'bg-red-50 text-red-500'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-teal-50 border-2 border-teal-300 rounded-2xl p-4 text-center mb-6">
        <p className="text-sm text-teal-600 font-medium">Available to Spend</p>
        <MoneyDisplay cents={spendBalance} className="text-3xl font-bold text-teal-600" />
      </div>

      <form onSubmit={handleSpend} className="bg-white rounded-2xl p-4 border border-gray-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">How much?</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-2xl text-gray-300">$</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={(spendBalance / 100).toFixed(2)}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full text-center text-3xl font-bold py-3 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-teal-200 focus:border-teal-400 pl-8"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">What for?</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Candy, Toy, Book..."
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-teal-200 focus:border-teal-400"
          />
        </div>

        <button
          type="submit"
          disabled={spending || !amount || parseFloat(amount) <= 0}
          className="w-full bg-teal-500 text-white py-3 rounded-2xl font-medium hover:bg-teal-600 disabled:opacity-50 transition-colors text-lg"
        >
          {spending ? 'Spending...' : '🛍️ Spend It!'}
        </button>
      </form>
    </div>
  );
}
