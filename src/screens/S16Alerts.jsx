import React from 'react';
import { Icon } from '../components/Icons';
import { AppBar, BottomNav } from '../components/Layout';

export default function S16Alerts({
  t,
  langMode,
  onToggleLang,
  alerts,
  forceEmpty,
  onOpenAlert,
  onNavigate,
}) {
  const visibleAlerts = forceEmpty ? [] : alerts;
  const unreadAlerts = visibleAlerts.filter((a) => a.status === 'critical' && a.isNew).length;

  return (
    <>
      <AppBar title={t.alerts} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body with-nav">
        {visibleAlerts.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '12px',
              padding: '24px 8px',
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                background: 'var(--surface)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="bellx" size={36} />
            </div>
            <h2 className="state-heading">No alerts yet</h2>
            <p className="caption-text" style={{ maxWidth: '260px' }}>
              No alerts yet. When someone near you needs your blood group, it will appear here.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {visibleAlerts.map((alert) => {
              const isCritical = alert.status === 'critical';

              if (isCritical) {
                return (
                  <article
                    key={alert.id}
                    className="card"
                    onClick={() => onOpenAlert(alert)}
                    style={{
                      borderColor: 'var(--primary)',
                      borderInlineStartWidth: '5px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="chip chip-critical">
                        <Icon name="warn" size={14} />
                        <span>CRITICAL</span>
                      </span>
                      {alert.isNew && <span className="chip chip-new">New</span>}
                    </div>

                    <div className="subheading">
                      {alert.bloodGroup} Needed at {alert.shortHospital} ({alert.distance})
                    </div>

                    <div className="caption-text">{alert.timeAgo}</div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        color: 'var(--secondary)',
                        fontWeight: 700,
                        fontSize: '15px',
                        textDecoration: 'underline',
                      }}
                    >
                      <span>Tap to Review</span>
                      <Icon name="right" size={18} />
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={alert.id}
                  className="card-surface"
                  onClick={() => onOpenAlert(alert)}
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div>
                    <span className="chip chip-muted" style={{ background: '#E4E0DF' }}>
                      <Icon name="check" size={14} />
                      <span>FULFILLED</span>
                    </span>
                  </div>
                  <div className="subheading" style={{ color: 'var(--text-secondary)' }}>
                    {alert.bloodGroup} Needed at {alert.shortHospital}
                  </div>
                  <div className="caption-text">{alert.timeAgo}</div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <BottomNav activeTab="S16" onSelectTab={onNavigate} unreadAlerts={unreadAlerts} t={t} />
    </>
  );
}