import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getChild, updateInterest } from '../../api/children.js';
import { deposit } from '../../api/transactions.js';
import { getTransactions } from '../../api/transactions.js';
import BucketCard from '../../components/common/BucketCard.jsx';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';

export default function ChildDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [depositForm, setDepositForm] = useState({ amount: '', targetBucket: 'spend', note: '' });
  const [depositLoading, setDepositLoading] = useState(false);

  const [interestForm, setInterestForm] = useState({});
  const [interestLoading, setInterestLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const [c, t] = await Promise.all([
        getChild(id),
        getTransactions(id, { limit: 20 }),
      ]);
      setChild(c);
      setTransactions(t);
      setInterestForm({
        savingsInterestRate: c.savings_interest_rate,
        investInterestRate: c.invest_interest_rate,
        investLockDays: c.invest_lock_days,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleDeposit = async (e) => {
    e.preventDefault();
    setDepositLoading(true);
    try {
      await deposit({
        childId: parseInt(id),
        amountCents: Math.round(parseFloat(depositForm.amount) * 100),
        targetBucket: depositForm.targetBucket,
        note: depositForm.note || undefined,
      });
      setDepositForm({ amount: '', targetBucket: 'spend', note: '' });
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Deposit failed');
    } finally {
      setDepositLoading(false);
    }
  };

  const handleInterestSave = async () => {
    setInterestLoading(true);
    try {
      await updateInterest(id, interestForm);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update');
    } finally {
      setInterestLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!child) return <ErrorMessage message="Child not found" />;

  const typeColors = {
    deposit: 'text-teal-600 bg-teal-50',
    spend: 'text-red-500 bg-red-50',
    transfer: 'text-indigo-600 bg-indigo-50',
    interest: 'text-fuchsia-600 bg-fuchsia-50',
    allowance: 'text-amber-600 bg-amber-50',
    withdrawal: 'text-orange-500 bg-orange-50',
  };

  return (
    <div>
      <button onClick={() => navigate('/parent/dashboard')} className="text-pink-500 text-sm mb-4 hover:underline">
        &larr; Back to Dashboard
      </button>

      <div className="flex items-center gap-3 mb-6">
        <span className="text-4xl">{child.avatar}</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-700">{child.display_name}</h1>
          <p className="text-sm text-gray-400">@{child.username}</p>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-3 gap-3 mb-6">
        {(child.buckets || []).map((bucket) => (
          <BucketCard key={bucket.id} bucket={bucket} />
        ))}
      </div>

      {/* Deposit Form */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-semibold text-gray-600 mb-3">Make a Deposit</h3>
        <form onSubmit={handleDeposit} className="flex flex-wrap gap-3">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Amount ($)"
            value={depositForm.amount}
            onChange={(e) => setDepositForm({ ...depositForm, amount: e.target.value })}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-28 focus:ring-2 focus:ring-pink-200 outline-none"
            required
          />
          <select
            value={depositForm.targetBucket}
            onChange={(e) => setDepositForm({ ...depositForm, targetBucket: e.target.value })}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-pink-200 outline-none"
          >
            <option value="spend">Spend</option>
            <option value="save">Save</option>
            <option value="invest">Invest</option>
          </select>
          <input
            placeholder="Note (optional)"
            value={depositForm.note}
            onChange={(e) => setDepositForm({ ...depositForm, note: e.target.value })}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm flex-1 focus:ring-2 focus:ring-pink-200 outline-none"
          />
          <button
            type="submit"
            disabled={depositLoading}
            className="bg-teal-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-600 disabled:opacity-50"
          >
            {depositLoading ? 'Depositing...' : 'Deposit'}
          </button>
        </form>
      </div>

      {/* Interest Settings */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-semibold text-gray-600 mb-3">Interest Settings</h3>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Savings Rate (%/yr)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={interestForm.savingsInterestRate ?? ''}
              onChange={(e) => setInterestForm({ ...interestForm, savingsInterestRate: parseFloat(e.target.value) })}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:ring-2 focus:ring-fuchsia-200 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Invest Rate (%/yr)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={interestForm.investInterestRate ?? ''}
              onChange={(e) => setInterestForm({ ...interestForm, investInterestRate: parseFloat(e.target.value) })}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:ring-2 focus:ring-fuchsia-200 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Invest Lock (days)</label>
            <input
              type="number"
              min="0"
              max="365"
              value={interestForm.investLockDays ?? ''}
              onChange={(e) => setInterestForm({ ...interestForm, investLockDays: parseInt(e.target.value) })}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-full focus:ring-2 focus:ring-fuchsia-200 outline-none"
            />
          </div>
        </div>
        <button
          onClick={handleInterestSave}
          disabled={interestLoading}
          className="bg-fuchsia-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-fuchsia-600 disabled:opacity-50"
        >
          {interestLoading ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-600 mb-3">Recent Transactions</h3>
        {transactions.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-medium capitalize ${typeColors[tx.type] || 'text-gray-600 bg-gray-50'}`}>
                    {tx.type}
                  </span>
                  <span className="text-sm text-gray-600">{tx.note || '-'}</span>
                </div>
                <div className="text-right">
                  <MoneyDisplay
                    cents={tx.amount_cents}
                    className={`text-sm font-semibold ${
                      ['deposit', 'interest', 'allowance'].includes(tx.type) ? 'text-teal-600' : 'text-red-500'
                    }`}
                  />
                  <p className="text-xs text-gray-400">{new Date(tx.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
