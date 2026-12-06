import React, { useState, useEffect } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, BottomNav } from '../components/Layout';
import { BLOOD_BANKS, MASKED_DONORS } from '../data/mockData';

export default function S8Results({
  t,
  langMode,
  onToggleLang,
  isOffline,
  forceState, // null | 'loading' | 'empty' | 'error'
  onClearForceState,
  filters,
  unreadAlerts,
  onBackToSearch,
  onOpenEmergencyRequest,
  onNavigate,
  onShowToast,
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const isStock = filters.mode === 'stock';
  const group = filters.bloodGroup || 'B+';
  const loc = filters.location || 'Faisalabad';

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 750);
    return () => clearTimeout(timer);
  }, [filters, retryCount]);

  // Filter blood banks for Stock mode
  const matchingBanks = BLOOD_BANKS.filter((bank) => {
    const units = bank.stock[group] || 0;
    if (units <= 0) return false;
    if (!loc || loc.includes('All')) return true;
    return (
      bank.name.toLowerCase().includes(loc.split(',')[0].toLowerCase()) ||
      bank.zone.toLowerCase().includes(loc.toLowerCase())
    );
  });

  // Filter masked donors for Donor mode
  const matchingDonors = MASKED_DONORS.filter((d) => {
    if (d.bloodGroup !== group) return false;
    if (!loc || loc.includes('All')) return true;
    return d.zone.toLowerCase().includes(loc.toLowerCase());
  });

  const effectiveView = (() => {
    if (forceState) return forceState;
    if (isLoading) return 'loading';
    if (isOffline) return 'error';
    const count = isStock ? matchingBanks.length : matchingDonors.length;
    if (count === 0) return 'empty';
    return 'results';
  })();

  const handleRetry = () => {
    onClearForceState();
    setRetryCount((c) => c + 1);
  };

  return (
    <>
      <AppBar
        title={isStock ? t.bloodBankStock : t.eligibleDonors}
        onBack={onBackToSearch}
        langMode={langMode}
        onToggleLang={onToggleLang}
        t={t}
      />

      <main className="screen-body with-nav">
        {/* Tappable Filter Summary Chip */}
        <div>
          <button
            type="button"
            onClick={onBackToSearch}
            className="chip chip-muted"
            style={{
              border: 'none',
              cursor: 'pointer',
              minHeight: '38px',
              padding: '6px 14px',
              fontFamily: 'inherit',
            }}
          >
            <Icon name="pin" size={15} />
            <span>
              {group} · {loc.split(',')[0]} · Updated 10 mins ago
            </span>
          </button>
        </div>

        {/* LOADING STATE (Figure 27) */}
        {effectiveView === 'loading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((n) => (
              <div key={n} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="skeleton-line" style={{ width: 28, height: 28, borderRadius: '50%' }} />
                  <div className="skeleton-line" style={{ width: '65%', height: 16 }} />
                </div>
                <div className="skeleton-line" style={{ width: '40%', height: 22, borderRadius: 99 }} />
                <div className="skeleton-line" style={{ width: '100%', height: 12 }} />
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', color: 'var(--text-secondary)' }}>
              <span className="spinner spinner-dark" />
              <span>
                {isStock ? 'Fetching live blood bank stock...' : 'Fetching eligible nearby donors...'}
              </span>
            </div>
          </div>
        )}

        {/* EMPTY STATE (Figure 26) */}
        {effectiveView === 'empty' && (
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
              <Icon name="searchx" size={36} />
            </div>
            <h2 className="state-heading">Nothing found</h2>
            <p className="caption-text" style={{ maxWidth: '260px' }}>
              No eligible donors or stock found in this zone.
            </p>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
              <button type="button" className="btn btn-primary" onClick={onOpenEmergencyRequest}>
                <Icon name="drop" size={20} />
                <span>{t.reqUrgent}</span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={onBackToSearch}>
                <span>Change Search</span>
              </button>
            </div>
          </div>
        )}

        {/* ERROR STATE (Figure 28) */}
        {effectiveView === 'error' && (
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
                background: 'var(--error-bg)',
                color: 'var(--error)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="wifioff" size={36} />
            </div>
            <h2 className="state-heading">Could not load stock</h2>
            <p className="caption-text">Network timed out in hospital ward.</p>
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
              <button type="button" className="btn btn-primary" onClick={handleRetry}>
                <Icon name="refresh" size={20} />
                <span>Try Again</span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={onBackToSearch}>
                <span>Go Back</span>
              </button>
            </div>
          </div>
        )}

        {/* RESULTS: BLOOD BANK STOCK MODE (Figure 25) */}
        {effectiveView === 'results' && isStock && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {matchingBanks.map((bank) => {
              const units = bank.stock[group] || 0;
              const isExpanded = expandedId === bank.id;

              return (
                <article key={bank.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: 'var(--secondary)' }}>
                      <Icon name="hospital" size={20} />
                    </span>
                    <h2 className="subheading">{bank.name}</h2>
                  </div>

                  <div>
                    <span className={`chip ${bank.isStale ? 'chip-warning' : 'chip-success'}`}>
                      {units} {units === 1 ? 'Unit' : 'Units'} Available
                    </span>
                  </div>

                  <p className="caption-text">Updated: {bank.updatedLabel}</p>

                  {bank.isStale && (
                    <div className="banner banner-warning">
                      <Icon name="warn" size={20} />
                      <span>Stock is older than 6 hours. Call the bank before you travel.</span>
                    </div>
                  )}

                  {isExpanded && (
                    <div
                      className="card-surface"
                      style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '2px' }}
                    >
                      <div className="caption-text" style={{ color: 'var(--text)' }}>
                        <strong>Address:</strong> {bank.address} ({bank.distance})
                      </div>
                      <div className="caption-text" style={{ color: 'var(--text)' }}>
                        <strong>Phone:</strong> {bank.phone}
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ minHeight: '48px' }}
                        onClick={() => onShowToast(`Calling ${bank.name}: ${bank.phone}`)}
                      >
                        <Icon name="phone" size={18} />
                        <span>Call Bank</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ minHeight: '48px' }}
                    onClick={() => setExpandedId(isExpanded ? null : bank.id)}
                  >
                    <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* RESULTS: MASKED ELIGIBLE DONORS MODE (Privacy-first) */}
        {effectiveView === 'results' && !isStock && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {matchingDonors.map((donor) => (
              <article key={donor.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <h2 className="subheading">{donor.id}</h2>
                  <span className="chip chip-success">
                    <Icon name="check" size={14} />
                    <span>Eligible</span>
                  </span>
                </div>
                <p className="caption-text">
                  {donor.zone} · {donor.distance} away · Blood Group {donor.bloodGroup}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <Icon name="lock" size={15} />
                  <span>Phone number stays masked until donor accepts an emergency request.</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: '48px', marginTop: '4px' }}
                  onClick={onOpenEmergencyRequest}
                >
                  <Icon name="drop" size={18} />
                  <span>Send Emergency Request</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </main>

      <BottomNav activeTab="S7" onSelectTab={onNavigate} unreadAlerts={unreadAlerts} t={t} />
    </>
  );
}