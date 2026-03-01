import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { getTransactions } from '../../api/transactions.js';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function ChildHistoryPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getTransactions(user.id, { limit: 50 })
        .then(setTransactions)
        .finally(() => setLoading(false));
    }
  }, [user]);

  const typeConfig = {
    deposit: { icon: '💰', color: 'text-teal-600', bg: 'bg-teal-50', sign: '+' },
    spend: { icon: '🛍️', color: 'text-red-500', bg: 'bg-red-50', sign: '-' },
    transfer: { icon: '↔️', color: 'text-indigo-600', bg: 'bg-indigo-50', sign: '' },
    interest: { icon: '✨', color: 'text-fuchsia-600', bg: 'bg-fuchsia-50', sign: '+' },
    allowance: { icon: '🪙', color: 'text-amber-600', bg: 'bg-amber-50', sign: '+' },
    withdrawal: { icon: '📤', color: 'text-orange-500', bg: 'bg-orange-50', sign: '-' },
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-700 mb-4">History</h1>

      {transactions.length === 0 ? (
        <div className="text-center py-8">
          <span className="text-4xl">📋</span>
          <p className="text-gray-400 mt-2">No transactions yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => {
            const config = typeConfig[tx.type] || typeConfig.deposit;
            return (
              <div key={tx.id} className={`${config.bg} rounded-2xl p-3 flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">{config.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-700">{tx.note || tx.type}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(tx.created_at).toLocaleString()}
                      {tx.from_bucket && tx.to_bucket && (
                        <span className="capitalize"> | {tx.from_bucket} → {tx.to_bucket}</span>
                      )}
                    </p>
                  </div>
                </div>
                <span className={`font-bold ${config.color}`}>
                  {config.sign}<MoneyDisplay cents={tx.amount_cents} />
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
