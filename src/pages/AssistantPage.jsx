import { useCallback, useEffect, useState } from 'react';

import { assistantApi } from '../api/endpoints.js';
import CopyField from '../components/CopyField.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { formatDateTime } from '../utils/format.js';

/** Assistant settings, public URL, regenerate, embed code (FR-09, FR-10, FR-11). */
export default function AssistantPage() {
  const [assistant, setAssistant] = useState(null);
  const [embed, setEmbed] = useState(null);
  const [form, setForm] = useState({ displayName: '', welcomeMessage: '', demoMode: false });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const apply = (data) => {
    setAssistant(data);
    setForm({ displayName: data.displayName, welcomeMessage: data.welcomeMessage, demoMode: data.demoMode });
  };

  const load = useCallback(async () => {
    try {
      // The assistant must exist before the embed code is asked for (GET creates it on first call).
      const data = await assistantApi.get();
      apply(data);
      setEmbed(await assistantApi.embedCode());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirty =
    assistant &&
    (form.displayName.trim() !== assistant.displayName ||
      form.welcomeMessage.trim() !== assistant.welcomeMessage ||
      form.demoMode !== assistant.demoMode);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.displayName.trim() || !form.welcomeMessage.trim()) {
      setNotice(null);
      setError({ message: 'Name and welcome message cannot be empty.' });
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      apply(
        await assistantApi.update({
          displayName: form.displayName.trim(),
          welcomeMessage: form.welcomeMessage.trim(),
          demoMode: form.demoMode,
        }),
      );
      setEmbed(await assistantApi.embedCode()); // iframe title uses the name
      setNotice('Settings saved.');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    const ok = window.confirm(
      'Create a new assistant URL?\n\nThe current URL and embed code stop working immediately. ' +
        'Any website using the old embed code must be updated.',
    );
    if (!ok) return;
    setRegenerating(true);
    setError(null);
    setNotice(null);
    try {
      apply(await assistantApi.regenerateToken());
      setEmbed(await assistantApi.embedCode());
      setNotice('New URL created. The old URL no longer works.');
    } catch (err) {
      setError(err);
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) return <Spinner label="Loading your assistant…" />;
  if (loadError) return <ErrorMessage error={loadError} />;

  return (
    <section className="assistant-page">
      <div className="page-head">
        <h1>Assistant</h1>
        <span className={`badge badge-${assistant.status === 'ACTIVE' ? 'ready' : 'failed'}`}>
          {assistant.status === 'ACTIVE' ? 'Active' : 'Disabled'}
        </span>
      </div>
      <p className="muted">Visitors use this link to ask questions about your documents. No login needed.</p>

      <ErrorMessage error={error} />
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      <div className="card stack">
        <h2>Public link</h2>
        <CopyField label="Assistant URL" value={assistant.assistantUrl} />
        <div className="row">
          <a className="button-link" href={assistant.assistantUrl} target="_blank" rel="noopener noreferrer">
            Open assistant ↗
          </a>
          <button type="button" className="danger" onClick={handleRegenerate} disabled={regenerating}>
            {regenerating ? 'Regenerating…' : 'Regenerate URL'}
          </button>
        </div>
        <p className="muted small">Last regenerated {formatDateTime(assistant.tokenRotatedAt)}</p>
      </div>

      <div className="card stack">
        <h2>Embed on your website</h2>
        <p className="muted small">Paste this into any HTML page to show the assistant there.</p>
        <CopyField label="Embed code (iframe)" value={embed?.iframe} multiline />
      </div>

      <form className="card stack" onSubmit={handleSave}>
        <h2>Settings</h2>
        <label>
          Display name
          <input
            required
            maxLength={80}
            value={form.displayName}
            onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          />
        </label>
        <label>
          Welcome message
          <textarea
            required
            maxLength={500}
            rows={3}
            value={form.welcomeMessage}
            onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })}
          />
          <span className="muted small">{form.welcomeMessage.length} / 500</span>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={form.demoMode}
            onChange={(e) => setForm({ ...form, demoMode: e.target.checked })}
          />
          Demo mode — show how each answer was decided (for presentations)
        </label>
        <div className="row">
          <button type="submit" disabled={!dirty || saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
