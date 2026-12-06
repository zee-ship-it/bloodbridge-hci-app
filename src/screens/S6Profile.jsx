import React from 'react';
import { Icon } from '../components/Icons';
import { AppBar, BottomNav } from '../components/Layout';

export default function S6Profile({
  t,
  langMode,
  onToggleLang,
  donorProfile,
  loggedInPhone,
  alertsEnabled,
  onToggleAlerts,
  cooldownInfo,
  showEmptyHistory,
  unreadAlerts,
  onNavigate,
  onShowToast,
}) {
  const isRegistered = Boolean(donorProfile);
  const name = donorProfile?.name || 'Guest User';
  const bloodGroup = donorProfile?.bloodGroup || 'Not set';
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const progressPct = Math.min(100, Math.max(8, Math.round((cooldownInfo.dayNumber / 90) * 100)));

  const menuRows = [
    {
      id: 'edit-donor',
      icon: 'heart',
      label: isRegistered ? 'Update Donor Details' : t.becomeDonor,
      onClick: () => onNavigate('S5'),
    },
    {
      id: 'history',
      icon: 'list',
      label: 'Donation History',
      onClick: () => onShowToast('This feature is coming soon.'),
    },
    {
      id: 'drives',
      icon: 'cal',
      label: 'Upcoming Donation Drives',
      onClick: () => onShowToast('This feature is coming soon.'),
    },
    {
      id: 'settings',
      icon: 'sliders',
      label: t.settings,
      onClick: () => onNavigate('S18'),
    },
    {
      id: 'help',
      icon: 'help',
      label: 'Help / FAQ',
      onClick: () => onShowToast('This feature is coming soon.'),
    },
  ];

  return (
    <>
      <AppBar title={t.myProfile} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body with-nav">
        <section className="card-surface" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <span
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                background: 'var(--secondary)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {initials}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {name}
              </div>
              {loggedInPhone && (
                <div className="caption-text" style={{ fontSize: '12.5px' }}>
                  {loggedInPhone}
                </div>
              )}
              <span className="chip chip-primary-tint" style={{ marginTop: '4px' }}>
                <Icon name="drop" size={13} />
                <span>{bloodGroup}</span>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Alerts: {alertsEnabled ? 'ON' : 'OFF'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={alertsEnabled}
              aria-label="Toggle emergency alerts"
              className={`switch ${alertsEnabled ? 'on' : ''}`}
              onClick={onToggleAlerts}
            >
              <span className="switch-thumb">
                {alertsEnabled && <Icon name="check" size={14} />}
              </span>
            </button>
          </div>
        </section>

        {!isRegistered ? (
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="subheading">Not registered as a donor yet</div>
            <p className="caption-text">
              Add your blood group, city zone, and last donation date to track your 90-day eligibility and receive nearby alerts.
            </p>
            <button type="button" className="btn btn-primary" style={{ minHeight: '48px' }} onClick={() => onNavigate('S5')}>
              <Icon name="heart" size={18} />
              <span>{t.becomeDonor}</span>
            </button>
          </section>
        ) : cooldownInfo.isResting ? (
          <section className="card" style={{ borderColor: 'var(--border)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--secondary)', marginTop: '2px' }}>
                <Icon name="clock" size={24} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '17px' }}>
                  Next Eligible Date: {cooldownInfo.nextDateText}
                </div>
                <div className="caption-text" style={{ marginTop: '2px' }}>
                  {cooldownInfo.daysLeft} days left. Resting period active.
                </div>
              </div>
            </div>

            <div style={{ height: 10, borderRadius: 99, background: 'var(--disabled-bg)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${progressPct}%`,
                  background: 'var(--secondary)',
                  borderRadius: 99,
                }}
              />
            </div>

            <div className="caption-text">Day {cooldownInfo.dayNumber} of 90</div>
          </section>
        ) : (
          <section className="banner banner-success" style={{ flexDirection: 'column', padding: '16px', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px', fontWeight: 700 }}>
              <Icon name="checkc" size={24} />
              <span>You can donate now.</span>
            </div>
            <p style={{ color: 'var(--text)', fontSize: '14px' }}>
              Your 90 day resting period is over. You will receive alerts for {bloodGroup} requests near you.
            </p>
          </section>
        )}

        {showEmptyHistory && (
          <section className="card" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'var(--primary-tint)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name="list" size={22} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>No donations yet.</div>
              <div className="caption-text">Your first donation will appear here.</div>
            </div>
          </section>
        )}

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {menuRows
            .filter((row) => !(showEmptyHistory && row.id === 'history'))
            .map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={row.onClick}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minHeight: '56px',
                  padding: '12px 4px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--divider)',
                  fontFamily: 'inherit',
                  fontSize: '16px',
                  color: 'var(--text)',
                  cursor: 'pointer',
                  textAlign: 'start',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <Icon name={row.icon} size={20} />
                  <span>{row.label}</span>
                </span>
                <Icon name="right" size={18} />
              </button>
            ))}
        </div>
      </main>

      <BottomNav activeTab="S6" onSelectTab={onNavigate} unreadAlerts={unreadAlerts} t={t} />
    </>
  );
}