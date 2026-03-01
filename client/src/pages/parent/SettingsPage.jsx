import { useState, useEffect } from 'react';
import { getFamily, createInvite, getInvites } from '../../api/family.js';
import { getRecurring, createRecurring, updateRecurring, deleteRecurring } from '../../api/recurring.js';
import { runInterest } from '../../api/interest.js';
import { getChildren } from '../../api/children.js';
import MoneyDisplay from '../../components/common/MoneyDisplay.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function SettingsPage() {
  const [family, setFamily] = useState(null);
  const [invites, setInvites] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [showRecurring, setShowRecurring] = useState(false);
  const [recurringForm, setRecurringForm] = useState({
    childId: '', amountCents: '', frequency: 'weekly', targetBucket: 'spend', dayOfWeek: 1,
  });

  const load = async () => {
    try {
      setLoading(true);
      const [f, inv, rec, kids] = await Promise.all([
        getFamily(), getInvites(), getRecurring(), getChildren(),
      ]);
      setFamily(f);
      setInvites(inv);
      setRecurring(rec);
      setChildren(kids);
      if (kids.length > 0 && !recurringForm.childId) {
        setRecurringForm((prev) => ({ ...prev, childId: kids[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreateInvite = async () => {
    try {
      const inv = await createInvite();
      setMessage(`Invite code: ${inv.inviteCode} (expires ${new Date(inv.expiresAt).toLocaleDateString()})`);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to create invite');
    }
  };

  const handleRunInterest = async () => {
    try {
      const result = await runInterest();
      setMessage(`Interest applied! ${result.childrenProcessed} children processed, total earned: $${(result.totalEarnedCents / 100).toFixed(2)}`);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed');
    }
  };

  const handleAddRecurring = async (e) => {
    e.preventDefault();
    try {
      await createRecurring({
        childId: parseInt(recurringForm.childId),
        amountCents: Math.round(parseFloat(recurringForm.amountCents) * 100),
        frequency: recurringForm.frequency,
        targetBucket: recurringForm.targetBucket,
        dayOfWeek: parseInt(recurringForm.dayOfWeek),
      });
      setShowRecurring(false);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed');
    }
  };

  const handleDeleteRecurring = async (id) => {
    try {
      await deleteRecurring(id);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed');
    }
  };

  const handleToggleRecurring = async (item) => {
    try {
      await updateRecurring(item.id, { active: !item.active });
      await load();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed');
    }
  };

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-700">Settings</h1>

      {message && (
        <div className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl text-sm">
          {message}
          <button onClick={() => setMessage('')} className="ml-2 text-indigo-400 hover:text-indigo-600">Dismiss</button>
        </div>
      )}

      {/* Family Info */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-600 mb-3">Family</h2>
        <p className="text-gray-700">{family?.name}</p>
        <p className="text-sm text-gray-400 mt-1">{family?.members?.length || 0} members</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {family?.members?.map((m) => (
            <span key={m.id} className="bg-pink-50 text-pink-600 px-2 py-1 rounded-lg text-xs capitalize font-medium">
              {m.username} ({m.role})
            </span>
          ))}
        </div>
      </div>

      {/* Invite Co-Parent */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-600 mb-3">Invite Co-Parent</h2>
        <button
          onClick={handleCreateInvite}
          className="bg-pink-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-pink-600 transition-colors"
        >
          Generate Invite Code
        </button>
        {invites.length > 0 && (
          <div className="mt-3 space-y-1">
            {invites.map((inv) => (
              <div key={inv.id} className="flex items-center gap-2 text-sm">
                <code className="bg-gray-100 px-2 py-1 rounded-lg font-mono text-gray-700">{inv.invite_code}</code>
                <span className="text-gray-400">
                  expires {new Date(inv.expires_at).toLocaleDateString()}
                </span>
                {inv.accepted_by && <span className="text-teal-500 text-xs font-medium">Used</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recurring Allowances */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-600">Recurring Allowances</h2>
          <button
            onClick={() => setShowRecurring(!showRecurring)}
            className="text-pink-500 text-sm font-medium hover:underline"
          >
            + Add
          </button>
        </div>

        {showRecurring && (
          <form onSubmit={handleAddRecurring} className="bg-pink-50 rounded-xl p-3 mb-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={recurringForm.childId}
                onChange={(e) => setRecurringForm({ ...recurringForm, childId: e.target.value })}
                className="border border-gray-200 rounded-xl px-2 py-1.5 text-sm"
                required
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.display_name}</option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Amount ($)"
                value={recurringForm.amountCents}
                onChange={(e) => setRecurringForm({ ...recurringForm, amountCents: e.target.value })}
                className="border border-gray-200 rounded-xl px-2 py-1.5 text-sm"
                required
              />
              <select
                value={recurringForm.frequency}
                onChange={(e) => setRecurringForm({ ...recurringForm, frequency: e.target.value })}
                className="border border-gray-200 rounded-xl px-2 py-1.5 text-sm"
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Biweekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <select
                value={recurringForm.targetBucket}
                onChange={(e) => setRecurringForm({ ...recurringForm, targetBucket: e.target.value })}
                className="border border-gray-200 rounded-xl px-2 py-1.5 text-sm"
              >
                <option value="spend">Spend</option>
                <option value="save">Save</option>
              </select>
              <select
                value={recurringForm.dayOfWeek}
                onChange={(e) => setRecurringForm({ ...recurringForm, dayOfWeek: e.target.value })}
                className="border border-gray-200 rounded-xl px-2 py-1.5 text-sm"
              >
                {dayNames.map((name, i) => (
                  <option key={i} value={i}>{name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="bg-pink-500 text-white px-3 py-1.5 rounded-xl text-sm hover:bg-pink-600">
              Add Allowance
            </button>
          </form>
        )}

        {recurring.length === 0 ? (
          <p className="text-gray-400 text-sm">No recurring allowances set up</p>
        ) : (
          <div className="space-y-2">
            {recurring.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {r.display_name}: <MoneyDisplay cents={r.amount_cents} className="font-semibold" />
                  </p>
                  <p className="text-xs text-gray-400 capitalize">
                    {r.frequency} on {dayNames[r.day_of_week]} → {r.target_bucket}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleRecurring(r)}
                    className={`text-xs px-2 py-1 rounded-lg font-medium ${r.active ? 'bg-teal-50 text-teal-600' : 'bg-gray-100 text-gray-400'}`}
                  >
                    {r.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    onClick={() => handleDeleteRecurring(r.id)}
                    className="text-xs text-red-400 hover:text-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manual Interest */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-600 mb-3">Interest</h2>
        <p className="text-sm text-gray-500 mb-2">
          Interest runs automatically every Sunday. You can also trigger it manually.
        </p>
        <button
          onClick={handleRunInterest}
          className="bg-fuchsia-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-fuchsia-600 transition-colors"
        >
          Run Interest Now
        </button>
      </div>
    </div>
  );
}
