# DecisionDesk Dashboard — Implementation Steps

React 19 + Vite + React Router. Plain `fetch` through `src/api/client.js`. No UI library.
The chat widget and `demo-site.html` are plain JS and are not part of this app (step 7).

## Step 1 — Skeleton ✅
- [x] Vite + React project, dev proxy `/api` → `http://localhost:8080`
- [x] Routes: `/login`, `/register`, `/documents`, `/assistant`, `/usage`, 404
- [x] API client: JWT header, problem+json → `ApiError` (`code`, `detail`, `errors`, `traceId`), 401 → logout
- [x] Auth context: token in `sessionStorage` with expiry, `GET /api/me` on load
- [x] Protected routes, dashboard layout (header, nav, logout), base styles

## Step 2 — Authentication (FR-01, FR-02, FR-03)
- [x] Register form → `POST /api/auth/register`
- [x] Login form → `POST /api/auth/login`
- [ ] Verify against the running backend: field errors, `EMAIL_ALREADY_REGISTERED`, `INVALID_CREDENTIALS`
- [ ] Header shows organization name and email from `GET /api/me`
- [ ] Logout clears the token; expired token redirects to login

## Step 3 — Knowledge base panel (FR-06, FR-07, FR-08) ✅
- [x] Upload: file picker + drag and drop, `.pdf` only, client check ≤ 10 MB before sending
- [x] Show the backend message for each error code: `UNSUPPORTED_FILE_TYPE`, `PDF_INVALID`, `PDF_ENCRYPTED`,
      `PDF_EMPTY`, `PDF_PAGE_LIMIT_EXCEEDED`, `PDF_SIZE_LIMIT_EXCEEDED`, `DOCUMENT_LIMIT_REACHED`, `DOCUMENT_DUPLICATE`
- [x] Document table: name, pages, size, status badge (PROCESSING / READY / FAILED), chunks, uploaded at
- [x] Poll `GET /api/documents` every few seconds while any document is PROCESSING
- [x] "x / 10 documents used"; disable upload at the limit
- [x] Delete with confirm; reprocess button on FAILED with the reason (`PDF_NO_TEXT`, `DOCUMENT_PROCESSING_FAILED`)
- [x] Empty state for a new organization

## Step 4 — Assistant (FR-09, FR-10, FR-11) — needs backend "Assistant URL"
- [ ] Show assistant name, welcome message, public URL; edit and save
- [ ] Regenerate token with a warning that the old URL and embed code stop working
- [ ] Embed code (iframe, optional script) with copy-to-clipboard
- [ ] "Open assistant" link to `/a/{token}` in a new tab

## Step 5 — Usage (FR-21) — needs backend usage endpoint
- [ ] Totals: questions asked, answered, not covered by the knowledge base
- [ ] Recent questions list

## Step 6 — Polish
- [ ] Loading and error states on every page, consistent toasts for success
- [ ] Responsive layout down to tablet width
- [ ] Accessibility: labels, focus states, keyboard use
- [ ] Friendly fallback for `NETWORK_ERROR` and 5xx with `traceId`

## Step 7 — Chat widget and demo page (FR-12, FR-13) — plain JS, served by the backend
- [ ] `/a/{token}` chat page: welcome text, question box, answer with `File.pdf — Page N` references
- [ ] Render answers with `textContent` only (no HTML), strict CSP
- [ ] `demo-site.html`: an external-looking page with the iframe
- [ ] Chat page may be framed; dashboard refuses framing

## Step 8 — Build and serve
- [ ] `npm run build` → `dist/`
- [ ] Serve `dist/` from Spring Boot static resources or nginx, with SPA fallback to `index.html`
- [ ] Production API base is the same origin (no proxy needed)
