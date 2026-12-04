import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="auth-page">
      <div className="card auth-card">
        <h1>Page not found</h1>
        <Link to="/">Go to the dashboard</Link>
      </div>
    </div>
  );
}
