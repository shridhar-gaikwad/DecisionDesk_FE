# DecisionDesk Dashboard

Admin dashboard for DecisionDesk: register an organization, manage the PDF knowledge base,
get the assistant URL and embed code.

## Stack
React 19 · Vite · React Router · plain `fetch`

## Run
Requires Node.js 20+ and the backend on `http://localhost:8080`.

```bash
npm install
npm run dev        # http://localhost:5173, /api is proxied to the backend
```

Copy `.env.example` to `.env` to point the proxy at a different backend (`BACKEND_URL`).

## Build
```bash
npm run build      # static files in dist/
```

## Structure
```
src/
  api/          fetch wrapper (JWT, problem+json errors) and all endpoints
  auth/         token storage, auth context, protected routes
  components/   layout, spinner, error message
  pages/        login, register, documents, assistant, usage
  styles/       global CSS
```

See `IMPLEMENTATION-STEPS.md` for the build plan.
