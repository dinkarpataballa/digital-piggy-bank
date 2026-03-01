import { useState, useEffect } from 'react';
import { getMyBuckets } from '../../api/buckets.js';
import BucketCard from '../../components/common/BucketCard.jsx';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function MyMoneyPage() {
  const [buckets, setBuckets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyBuckets()
      .then(setBuckets)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const total = buckets.reduce((sum, b) => sum + b.balance_cents, 0);

  return (
    <div>
      {/* Piggy bank visual */}
      <div className="text-center mb-6">
        <div className="inline-block relative">
          <span className="text-8xl block animate-bounce" style={{ animationDuration: '3s' }}>🐷</span>
        </div>
        <p className="text-sm text-gray-500 mt-2">Total Savings</p>
        <MoneyDisplay cents={total} className="text-4xl font-bold text-pink-500" />
      </div>

      {/* Bucket cards */}
      <div className="grid grid-cols-3 gap-3">
        {buckets.map((bucket) => (
          <BucketCard key={bucket.id} bucket={bucket} />
        ))}
      </div>

      {/* Fun facts */}
      <div className="mt-6 bg-white/70 rounded-2xl p-4 text-center">
        <p className="text-sm text-gray-500">
          {total === 0
            ? 'Your piggy bank is empty! Ask your parent for an allowance 🪙'
            : total < 1000
            ? 'Great start! Keep saving! 🌟'
            : total < 5000
            ? 'You\'re doing amazing! Your money is growing! 🚀'
            : 'Wow, look at all that money! You\'re a saving superstar! ⭐'}
        </p>
      </div>
    </div>
  );
}
