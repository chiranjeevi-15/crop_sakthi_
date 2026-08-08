import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Sprout, LayoutDashboard, Leaf, Bug, Clock, Info, LogOut, Menu, X, Globe } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t, languages } = useLanguage();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { to: '/recommend', label: t('recommend'), icon: Leaf },
    { to: '/disease', label: t('disease'), icon: Bug },
    { to: '/history', label: t('history'), icon: Clock },
    { to: '/about', label: t('about'), icon: Info },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-brand">
          <Sprout className="navbar-logo-icon" />
          <span className="navbar-logo-text">{t('appTitle')}</span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`navbar-link ${location.pathname === to ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          ))}
        </div>

        <div className="navbar-actions">
          <div className="language-selector-wrapper">
            <Globe size={16} className="lang-icon" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="language-select"
              aria-label={t('selectLanguage')}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.native}
                </option>
              ))}
            </select>
          </div>

          {user && (
            <div className="navbar-user">
              <div className="navbar-avatar">
                {(user.name || 'F')[0].toUpperCase()}
              </div>
              <span className="navbar-username hide-mobile">{user.name || 'Farmer'}</span>
              <button className="btn btn-sm btn-secondary" onClick={logout} title={t('logout')}>
                <LogOut size={14} />
                <span className="hide-mobile">{t('logout')}</span>
              </button>
            </div>
          )}
          <button 
            className="navbar-hamburger" 
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
