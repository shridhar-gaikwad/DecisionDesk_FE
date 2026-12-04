// Step 3 (FR-06, FR-07): knowledge base panel.
// To build: upload (PDF, ≤10 MB, ≤20 pages, 10 per org), list with status polling,
// delete, reprocess FAILED, "x / 10 used" from the response's `limits`.
export default function DocumentsPage() {
  return (
    <section>
      <h1>Knowledge base</h1>
      <p className="muted">Upload PDFs your assistant answers from. Coming in step 3.</p>
    </section>
  );
}
