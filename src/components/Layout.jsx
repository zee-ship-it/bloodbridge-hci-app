import React from 'react';
import { Icon } from './Icons';

export function AppBar({ title, isHome = false, onBack, langMode, onToggleLang, t }) {
  return (
    <header className="app-bar">
      <div className="app-bar-left">
        {isHome ? (
          <span className="brand-circle" aria-hidden="true">
            <Icon name="drop" size={20} filled />
          </span>
        ) : onBack ? (
          <button
            type="button"
            className="icon-btn"
            onClick={onBack}
            aria-label="Go back"
          >
            <Icon name="back" size={22} />
          </button>
        ) : null}
        <h1 className="app-bar-title">{title || t.brand}</h1>
      </div>

      <button
        type="button"
        className="lang-toggle"
        onClick={onToggleLang}
        aria-label="Switch language between Urdu and English"
      >
        <span className={`urdu-word ${langMode === 'ur' ? 'active-lang' : ''}`}>اردو</span>
        <span aria-hidden="true">|</span>
        <span className={langMode !== 'ur' ? 'active-lang' : ''}>EN</span>
      </button>
    </header>
  );
}

export function BottomNav({ activeTab, onSelectTab, unreadAlerts, t }) {
  const tabs = [
    { id: 'S4', label: t.navHome, icon: 'home' },
    { id: 'S7', label: t.navFind, icon: 'search' },
    { id: 'S16', label: t.navAlerts, icon: 'bell', badge: unreadAlerts },
    { id: 'S6', label: t.navProfile, icon: 'user' },
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon name={tab.icon} size={22} filled={isActive} />
            {tab.badge > 0 && <span className="nav-badge">{tab.badge}</span>}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function ConfirmDialog({
  icon = 'warn',
  title,
  message,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}) {
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div className="dialog-box">
        <div className="dialog-icon-circle">
          <Icon name={icon} size={26} />
        </div>
        <h2 id="dialog-title" className="state-heading">{title}</h2>
        <p className="body-text" style={{ color: 'var(--text-secondary)' }}>{message}</p>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
          <button type="button" className="btn btn-primary" onClick={onPrimary}>
            {primaryLabel}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Snackbar({ message, actionLabel, onAction }) {
  if (!message) return null;
  return (
    <div className="snackbar" role="status" aria-live="polite">
      <span>{message}</span>
      {actionLabel && onAction && (
        <button type="button" className="snackbar-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}