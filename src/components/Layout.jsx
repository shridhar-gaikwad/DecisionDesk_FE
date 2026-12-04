import { NavLink, Outlet, useNavigate } from 'react-router';

import { useAuth } from '../auth/AuthContext.jsx';

/** Dashboard frame: header with organization + user (FR-03), navigation, logout. */
export default function Layout() {
  const { account, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">DecisionDesk</div>
        <div className="org">{account?.organization?.name}</div>
        <div className="user">
          <span>{account?.user?.email}</span>
          <button type="button" className="link" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <nav className="app-nav">
        <NavLink to="/documents">Knowledge base</NavLink>
        <NavLink to="/assistant">Assistant</NavLink>
        <NavLink to="/usage">Usage</NavLink>
      </nav>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
