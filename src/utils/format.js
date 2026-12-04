export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

/** Why processing failed, in words an admin can act on (error codes from the backend). */
const FAILURE_REASONS = {
  PDF_NO_TEXT: 'No readable text found. Scanned or image-only PDFs are not supported.',
  DOCUMENT_PROCESSING_FAILED: 'Processing did not finish. Try reprocessing.',
};

export function failureReason(code) {
  return FAILURE_REASONS[code] || 'Processing failed. Try reprocessing.';
}
