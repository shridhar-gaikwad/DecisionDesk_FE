const LABELS = {
  PROCESSING: 'Processing',
  READY: 'Ready',
  FAILED: 'Failed',
};

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{LABELS[status] || status}</span>;
}
