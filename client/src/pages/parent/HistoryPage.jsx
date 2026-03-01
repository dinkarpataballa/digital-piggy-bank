import { useState, useEffect } from 'react';
import { getChildren } from '../../api/children.js';
import { getTransactions } from '../../api/transactions.js';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function HistoryPage() {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getChildren().then((kids) => {
      setChildren(kids);
      if (kids.length > 0) setSelectedChild(kids[0].id);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (selectedChild) {
      getTransactions(selectedChild, { limit: 100 }).then(setTransactions);
    }
  }, [selectedChild]);

  const typeColors = {
    deposit: 'text-teal-600 bg-teal-50',
    spend: 'text-red-500 bg-red-50',
    transfer: 'text-indigo-600 bg-indigo-50',
    interest: 'text-fuchsia-600 bg-fuchsia-50',
    allowance: 'text-amber-600 bg-amber-50',
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-700 mb-4">Transaction History</h1>

      <div className="flex gap-2 mb-4">
        {children.map((child) => (
          <button
            key={child.id}
            onClick={() => setSelectedChild(child.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              selectedChild === child.id
                ? 'bg-pink-500 text-white'
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-pink-50'
            }`}
          >
            {child.avatar} {child.display_name}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {transactions.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No transactions yet</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-medium capitalize ${typeColors[tx.type] || 'bg-gray-50 text-gray-500'}`}>
                    {tx.type}
                  </span>
                  <div>
                    <p className="text-sm text-gray-600">{tx.note || '-'}</p>
                    {tx.from_bucket && tx.to_bucket && (
                      <p className="text-xs text-gray-400 capitalize">{tx.from_bucket} → {tx.to_bucket}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <MoneyDisplay
                    cents={tx.amount_cents}
                    className={`font-semibold ${
                      ['deposit', 'interest', 'allowance'].includes(tx.type) ? 'text-teal-600' : 'text-red-500'
                    }`}
                  />
                  <p className="text-xs text-gray-400">
                    {new Date(tx.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
