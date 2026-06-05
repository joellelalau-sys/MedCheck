import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { icon: '🏠', label: 'Dashboard', route: '/' },
  { icon: '💊', label: 'My Meds', route: '/medications' },
  { icon: '⚠️', label: 'Interactions', route: '/interactions' },
  { icon: '🔔', label: 'Reminders', route: '/reminders' },
  { icon: '👤', label: 'Profile', route: '/profile' },
];

function Layout({ children }) {
  const location = useLocation();
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/medications')) return 'My Medications';
    if (path.startsWith('/interactions')) return 'Interaction Checker';
    if (path.startsWith('/reminders')) return 'Reminders';
    if (path.startsWith('/side-effects')) return 'Side Effects';
    if (path.startsWith('/profile') || path.startsWith('/settings')) return 'Profile & Settings';
    return 'MedCheck';
  };

  return (
    <div className="app-layout">
      {/* Skip to content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Sidebar — Desktop */}
      <aside className="sidebar" role="navigation" aria-label="Main navigation">
        <div className="sidebar-header">
          <NavLink to="/" className="sidebar-logo">
            <span style={{ fontSize: '1.75rem' }}>💊</span>
            MedCheck
          </NavLink>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.route}
              to={item.route}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              end={item.route === '/'}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          MedCheck v1.0
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Header */}
        <header className="top-header">
          <h1 className="top-header-title">{getPageTitle()}</h1>
          <span className="top-header-greeting">{greeting} 👋</span>
        </header>

        {/* Content Area */}
        <main id="main-content" className="content-area">
          {children}
        </main>
      </div>

      {/* Bottom Tab Bar — Mobile */}
      <nav className="bottom-tabs" role="navigation" aria-label="Main navigation">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.route}
            to={item.route}
            className={({ isActive }) =>
              `bottom-tab-link ${isActive ? 'active' : ''}`
            }
            end={item.route === '/'}
          >
            <span className="bottom-tab-icon">{item.icon}</span>
            <span className="bottom-tab-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default Layout;