import { useCallback, useEffect, useState } from 'react';

import { usageApi } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { formatDateTime } from '../utils/format.js';

const RANGES = [7, 30, 90];

const OUTCOME_LABELS = {
  ANSWERED: 'Answered',
  UNANSWERED: 'Not in knowledge base',
  NEEDS_REVIEW: 'Needs review',
  ERROR: 'Error',
};

const OUTCOME_BADGE = {
  ANSWERED: 'ready',
  UNANSWERED: 'processing',
  NEEDS_REVIEW: 'processing',
  ERROR: 'failed',
};

function percent(part, total) {
  return total === 0 ? '—' : `${Math.round((part / total) * 100)}%`;
}

function formatSeconds(ms) {
  if (!ms) return '—';
  return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;
}

/** How visitors use the assistant (FR-21): totals by outcome and the latest questions. */
export default function UsagePage() {
  const [days, setDays] = useState(30);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (range) => {
    setLoading(true);
    try {
      setUsage(await usageApi.get(range));
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(days);
  }, [days, load]);

  return (
    <section>
      <div className="page-head">
        <h1>Usage</h1>
        <div className="segmented" role="group" aria-label="Time range">
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              className={range === days ? 'active' : ''}
              aria-pressed={range === days}
              onClick={() => setDays(range)}
            >
              {range} days
            </button>
          ))}
        </div>
      </div>
      <p className="muted">Questions visitors asked your assistant in the selected period.</p>

      <ErrorMessage error={error} />

      {loading && !usage ? (
        <Spinner label="Loading usage…" />
      ) : (
        usage && (
          <>
            <div className={`stat-grid${loading ? ' loading' : ''}`}>
              <div className="card stat">
                <div className="stat-label">Questions asked</div>
                <div className="stat-value">{usage.asked}</div>
              </div>
              <div className="card stat">
                <div className="stat-label">Answered</div>
                <div className="stat-value">{usage.answered}</div>
                <div className="stat-note">{percent(usage.answered, usage.asked)} of questions</div>
              </div>
              <div className="card stat">
                <div className="stat-label">Not in knowledge base</div>
                <div className="stat-value">{usage.unanswered}</div>
                <div className="stat-note">Consider adding a document</div>
              </div>
              <div className="card stat">
                <div className="stat-label">Needs review</div>
                <div className="stat-value">{usage.needsReview}</div>
              </div>
              <div className="card stat">
                <div className="stat-label">Errors</div>
                <div className="stat-value">{usage.errors}</div>
              </div>
              <div className="card stat">
                <div className="stat-label">Average answer time</div>
                <div className="stat-value">{formatSeconds(usage.avgLatencyMs)}</div>
              </div>
            </div>

            <h2 className="section-title">Recent questions</h2>
            {usage.recent.length === 0 ? (
              <div className="card empty">
                <p>No questions in this period yet.</p>
                <p className="muted">Share your assistant link or embed it on your website to get started.</p>
              </div>
            ) : (
              <div className="card table-card">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Question</th>
                      <th>Outcome</th>
                      <th className="num">Sources</th>
                      <th className="num">Time</th>
                      <th>Asked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usage.recent.map((q) => (
                      <tr key={`${q.askedAt}-${q.question}`}>
                        <td className="question-cell">{q.question}</td>
                        <td>
                          <span className={`badge badge-${OUTCOME_BADGE[q.outcome] || 'processing'}`}>
                            {OUTCOME_LABELS[q.outcome] || q.outcome}
                          </span>
                        </td>
                        <td className="num">{q.referenceCount}</td>
                        <td className="num">{formatSeconds(q.latencyMs)}</td>
                        <td>{formatDateTime(q.askedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )
      )}
    </section>
  );
}
