import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getChildren, createChild } from '../../api/children.js';
import { getChildBuckets } from '../../api/buckets.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';

export default function DashboardPage() {
  const [children, setChildren] = useState([]);
  const [childBuckets, setChildBuckets] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newChild, setNewChild] = useState({ username: '', password: '', displayName: '' });
  const [addLoading, setAddLoading] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    try {
      setLoading(true);
      const kids = await getChildren();
      setChildren(kids);
      const bucketsMap = {};
      await Promise.all(
        kids.map(async (kid) => {
          bucketsMap[kid.id] = await getChildBuckets(kid.id);
        })
      );
      setChildBuckets(bucketsMap);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAddChild = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      await createChild(newChild);
      setNewChild({ username: '', password: '', displayName: '' });
      setShowAdd(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add child');
    } finally {
      setAddLoading(false);
    }
  };

  const totalForChild = (childId) => {
    const buckets = childBuckets[childId] || [];
    return buckets.reduce((sum, b) => sum + b.balance_cents, 0);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-700">Family Dashboard</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-pink-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-pink-600 transition-colors"
        >
          + Add Child
        </button>
      </div>

      {error && <ErrorMessage message={error} onRetry={load} />}

      {showAdd && (
        <form onSubmit={handleAddChild} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6 space-y-3">
          <h3 className="font-semibold text-gray-600">Add a New Child</h3>
          <div className="grid grid-cols-3 gap-3">
            <input
              placeholder="Display name"
              value={newChild.displayName}
              onChange={(e) => setNewChild({ ...newChild, displayName: e.target.value })}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-pink-200 outline-none"
              required
            />
            <input
              placeholder="Username"
              value={newChild.username}
              onChange={(e) => setNewChild({ ...newChild, username: e.target.value })}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-pink-200 outline-none"
              required
              minLength={3}
            />
            <input
              placeholder="Password"
              type="password"
              value={newChild.password}
              onChange={(e) => setNewChild({ ...newChild, password: e.target.value })}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-pink-200 outline-none"
              required
              minLength={4}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={addLoading}
              className="bg-pink-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-pink-600 disabled:opacity-50"
            >
              {addLoading ? 'Adding...' : 'Add Child'}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="bg-gray-100 text-gray-500 px-4 py-2 rounded-xl text-sm hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {children.length === 0 && !showAdd ? (
        <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100">
          <span className="text-5xl">🐷</span>
          <p className="text-gray-500 mt-3">No children yet. Add your first child to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {children.map((child) => (
            <div
              key={child.id}
              onClick={() => navigate(`/parent/child/${child.id}`)}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{child.avatar || '🐷'}</span>
                <div>
                  <h3 className="font-bold text-gray-700">{child.display_name}</h3>
                  <p className="text-sm text-gray-400">@{child.username}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs text-gray-400">Total</p>
                  <MoneyDisplay cents={totalForChild(child.id)} className="text-lg font-bold text-gray-700" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(childBuckets[child.id] || []).map((bucket) => {
                  const colors = {
                    spend: 'bg-teal-50 text-teal-600',
                    save: 'bg-indigo-50 text-indigo-600',
                    invest: 'bg-fuchsia-50 text-fuchsia-600',
                  };
                  return (
                    <div key={bucket.id} className={`text-center rounded-xl p-2 ${colors[bucket.type] || 'bg-gray-50'}`}>
                      <p className="text-xs capitalize opacity-70">{bucket.type}</p>
                      <MoneyDisplay cents={bucket.balance_cents} className="text-sm font-semibold" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
