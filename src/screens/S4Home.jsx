import React from 'react';
import { Icon } from '../components/Icons';
import { AppBar, BottomNav } from '../components/Layout';
import { ROMAN_HINTS } from '../data/translations';

export default function S4Home({
  t,
  langMode,
  onToggleLang,
  isOffline,
  isHomeLoading,
  isRegisteredDonor,
  activeRequest,
  unreadAlerts,
  onNavigate,
  onOpenStockSearch,
}) {
  const showRoman = langMode === 'roman';

  return (
    <>
      <AppBar isHome title={t.brand} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body with-nav">
        {isOffline && (
          <div className="banner banner-warning" role="status">
            <Icon name="wifioff" size={20} />
            <span><strong>{t.offlineBanner}</strong></span>
          </div>
        )}

        {/* Active Request Shortcut Banner if user pressed Back from S10 */}
        {activeRequest && (
          <button
            type="button"
            className="banner banner-info"
            style={{ border: '1.5px solid var(--secondary)', cursor: 'pointer', textAlign: 'start', width: '100%' }}
            onClick={() => onNavigate('S10')}
          >
            <Icon name="clock" size={20} />
            <div style={{ flex: 1 }}>
              <strong>Active Request #{activeRequest.id}: {activeRequest.bloodGroup} ({activeRequest.units} units)</strong>
              <div style={{ fontSize: '13px' }}>Tap to track live donor status</div>
            </div>
            <Icon name="right" size={18} />
          </button>
        )}

        {/* Primary Action Card (Version A) */}
        <button
          type="button"
          onClick={() => onNavigate('S9')}
          style={{
            width: '100%',
            background: 'var(--primary)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 'var(--radius-card)',
            padding: '20px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            textAlign: 'start',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <span
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: '#FFFFFF',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="drop" size={28} filled />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '20px', fontWeight: 700, lineHeight: 1.25 }}>{t.reqUrgent}</div>
            <div style={{ fontSize: '14px', opacity: 0.94, marginTop: '4px' }}>{t.reqSub}</div>
            {showRoman && (
              <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '4px', fontStyle: 'italic' }}>
                {ROMAN_HINTS.reqUrgent}
              </div>
            )}
          </div>
          <Icon name="right" size={22} />
        </button>

        {/* Secondary Action: Become a Donor OR View My Eligibility */}
        <button
          type="button"
          onClick={() => onNavigate(isRegisteredDonor ? 'S6' : 'S5')}
          style={{
            width: '100%',
            minHeight: '56px',
            background: 'var(--bg)',
            color: 'var(--primary)',
            border: '2px solid var(--primary)',
            borderRadius: 'var(--radius-card)',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'start',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '17px',
            fontWeight: 700,
          }}
        >
          <Icon name="heart" size={22} />
          <div style={{ flex: 1 }}>
            <div>{isRegisteredDonor ? t.viewEligibility : t.becomeDonor}</div>
            {showRoman && !isRegisteredDonor && (
              <span className="helper-roman">{ROMAN_HINTS.becomeDonor}</span>
            )}
          </div>
          <Icon name="right" size={20} />
        </button>

        {/* Live Blood Bank Stock Summary */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
          <div>
            <h2 className="subheading" style={{ fontSize: '19px' }}>{t.stockSummary}</h2>
            {showRoman && <span className="helper-roman">{ROMAN_HINTS.stockSummary}</span>}
          </div>

          <div className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {isHomeLoading ? (
              <>
                {[1, 2].map((n) => (
                  <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div className="skeleton-line" style={{ width: 48, height: 48, borderRadius: '50%', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div className="skeleton-line" style={{ width: '55%' }} />
                      <div className="skeleton-line" style={{ width: '75%', height: '12px' }} />
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <>
                {[
                  { group: 'O−', count: 4 },
                  { group: 'B+', count: 12 },
                ].map((item) => (
                  <div key={item.group} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: 'var(--primary-tint)',
                        color: 'var(--primary)',
                        fontWeight: 700,
                        fontSize: '17px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        direction: 'ltr',
                      }}
                    >
                      {item.group}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '17px' }}>
                        {item.count} {t.units}
                      </div>
                      <div className="caption-text">
                        {isOffline ? t.updated2h : t.updated10}
                      </div>
                    </div>
                  </div>
                ))}

                {isOffline && (
                  <div className="banner banner-warning" style={{ marginTop: '4px' }}>
                    <Icon name="warn" size={20} />
                    <span>{t.offlineStockWarn}</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <button type="button" className="btn-text" onClick={onOpenStockSearch}>
              {t.viewAllStock}
            </button>
          </div>
        </section>
      </main>

      <BottomNav
        activeTab="S4"
        onSelectTab={onNavigate}
        unreadAlerts={unreadAlerts}
        t={t}
      />
    </>
  );
}