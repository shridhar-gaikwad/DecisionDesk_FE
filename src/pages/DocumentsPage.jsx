import { useCallback, useEffect, useState } from 'react';

import { documentsApi } from '../api/endpoints.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import UploadDropzone from '../components/UploadDropzone.jsx';
import { failureReason, formatBytes, formatDateTime } from '../utils/format.js';

const POLL_INTERVAL_MS = 3000;

/** Knowledge base panel (FR-06, FR-07): upload, list with live status, delete, reprocess. */
export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [limits, setLimits] = useState({ documentsUsed: 0, documentsMax: 10 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await documentsApi.list();
      setDocuments(data.documents);
      setLimits(data.limits);
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Keep polling while anything is still being extracted/embedded.
  const anyProcessing = documents.some((d) => d.status === 'PROCESSING');
  useEffect(() => {
    if (!anyProcessing) return undefined;
    const timer = setInterval(refresh, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [anyProcessing, refresh]);

  const showError = (error) => {
    setNotice(null);
    setActionError(typeof error === 'string' ? { message: error } : error);
  };

  const showNotice = (message) => {
    setActionError(null);
    setNotice(message);
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setActionError(null);
    setNotice(null);
    try {
      const { document } = await documentsApi.upload(file);
      showNotice(`${document.filename} uploaded. It will be searchable once processing finishes.`);
      await refresh();
    } catch (err) {
      showError(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Delete ${doc.filename}? Your assistant will no longer answer from it.`)) return;
    setBusyId(doc.id);
    try {
      await documentsApi.remove(doc.id);
      showNotice(`${doc.filename} deleted.`);
      await refresh();
    } catch (err) {
      showError(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleReprocess = async (doc) => {
    if (
      doc.status === 'READY' &&
      !window.confirm(`Re-read ${doc.filename}? Your assistant won't use it until processing finishes.`)
    ) {
      return;
    }
    setBusyId(doc.id);
    try {
      await documentsApi.reprocess(doc.id);
      showNotice(`Reprocessing ${doc.filename}…`);
      await refresh();
    } catch (err) {
      showError(err);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading documents…" />;

  const atLimit = limits.documentsUsed >= limits.documentsMax;

  return (
    <section>
      <div className="page-head">
        <h1>Knowledge base</h1>
        <span className={`usage-pill${atLimit ? ' usage-pill-full' : ''}`}>
          {limits.documentsUsed} / {limits.documentsMax} documents
        </span>
      </div>
      <p className="muted">Your assistant answers visitors only from the PDFs uploaded here.</p>

      <ErrorMessage error={loadError} />

      {atLimit ? (
        <div className="card info">
          You&apos;ve reached {limits.documentsMax} documents. Delete one to upload another.
        </div>
      ) : (
        <UploadDropzone disabled={uploading} uploading={uploading} onFile={handleUpload} onReject={showError} />
      )}

      <ErrorMessage error={actionError} />
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      {documents.length === 0 ? (
        <div className="card empty">
          <p>No documents yet.</p>
          <p className="muted">Upload a PDF such as a policy, price list or FAQ to give your assistant knowledge.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="doc-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th className="num">Pages</th>
                <th className="num">Size</th>
                <th className="num">Chunks</th>
                <th>Uploaded</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td className="doc-name" title={doc.filename}>
                    {doc.filename}
                    {doc.status === 'FAILED' && <div className="failure">{failureReason(doc.errorCode)}</div>}
                  </td>
                  <td>
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="num">{doc.pageCount}</td>
                  <td className="num">{formatBytes(doc.sizeBytes)}</td>
                  <td className="num">{doc.status === 'READY' ? doc.chunkCount : '—'}</td>
                  <td>{formatDateTime(doc.createdAt)}</td>
                  <td className="actions">
                    {doc.status !== 'PROCESSING' && (
                      <button
                        type="button"
                        className="secondary"
                        disabled={busyId === doc.id}
                        onClick={() => handleReprocess(doc)}
                      >
                        Reprocess
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger"
                      disabled={busyId === doc.id}
                      onClick={() => handleDelete(doc)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
