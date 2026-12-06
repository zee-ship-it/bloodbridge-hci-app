import React, { useState, useEffect } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, ConfirmDialog } from '../components/Layout';

export default function S10TrackRequest({
  t,
  langMode,
  onToggleLang,
  isOffline,
  request,
  forceRefreshError,
  onClearRefreshError,
  onBackHome,
  onDonorAccepted,
  onCancelRequest,
  onShowToast,
}) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const req = request || {
    id: '4821',
    bloodGroup: 'B+',
    units: 2,
    hospital: 'Allied Hospital, Faisalabad',
    status: 'pending',
  };

  const effectiveStatus = isOffline && req.status !== 'accepted' ? 'offline' : req.status;

  // Automatically simulate a donor accepting after 4.5s when online & pending
  useEffect(() => {
    if (effectiveStatus === 'pending' && !forceRefreshError) {
      const timer = setTimeout(() => {
        onDonorAccepted();
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [effectiveStatus, forceRefreshError, onDonorAccepted]);

  const stepCircle = (state, num) => {
    const style = {
      width: 40,
      height: 40,
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      border: '2.5px solid var(--border)',
      background: 'var(--bg)',
      color: 'var(--text-secondary)',
    };
    if (state === 'done') {
      style.background = 'var(--secondary)';
      style.borderColor = 'var(--secondary)';
      style.color = '#fff';
      return <div style={style}><Icon name="check" size={20} /></div>;
    }
    if (state === 'done-green') {
      style.background = 'var(--success)';
      style.borderColor = 'var(--success)';
      style.color = '#fff';
      return <div style={style}><Icon name="check" size={20} /></div>;
    }
    if (state === 'active') {
      style.borderColor = 'var(--secondary)';
      style.color = 'var(--secondary)';
      return <div style={style}><Icon name="clock" size={20} /></div>;
    }
    if (state === 'warn') {
      style.borderColor = 'var(--warning-text)';
      style.color = 'var(--warning-text)';
      return <div style={style}><Icon name="clock" size={20} /></div>;
    }
    return <div style={style}>{num}</div>;
  };

  const s1 = effectiveStatus === 'offline' ? 'warn' : 'done';
  const s2 =
    effectiveStatus === 'accepted'
      ? 'done'
      : effectiveStatus === 'pending'
      ? 'active'
      : 'idle';
  const s3 = effectiveStatus === 'accepted' ? 'done-green' : 'idle';

  return (
    <>
      <AppBar title={t.trackRequest} onBack={onBackHome} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Summary Banner */}
          <div className="card-surface" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ color: 'var(--primary)' }}>
              <Icon name="drop" size={22} filled />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '16px' }}>
                {req.bloodGroup} Blood ({req.units} {req.units === 1 ? 'Unit' : 'Units'}), {req.hospital.split(',')[0]}
              </div>
              <div className="caption-text">Faisalabad · Request #{req.id}</div>
            </div>
          </div>

          {effectiveStatus === 'offline' && (
            <div className="banner banner-warning">
              <Icon name="wifioff" size={20} />
              <span><strong>Pending.</strong> We will send it when you are online.</span>
            </div>
          )}

          {/* 3-Step Progress Line */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr auto 1fr',
              alignItems: 'center',
              textAlign: 'center',
              padding: '4px 6px',
            }}
            aria-label="Request progress: Sent, Pending, Accepted"
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              {stepCircle(s1, 1)}
              <span style={{ fontSize: '13px', fontWeight: 700 }}>Sent</span>
            </div>
            <div style={{ height: 2, width: 38, background: s2 !== 'idle' ? 'var(--secondary)' : 'var(--divider)', marginBottom: '22px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              {stepCircle(s2, 2)}
              <span style={{ fontSize: '13px', fontWeight: s2 !== 'idle' ? 700 : 500 }}>Pending</span>
            </div>
            <div style={{ height: 2, width: 38, background: s3 !== 'idle' ? 'var(--secondary)' : 'var(--divider)', marginBottom: '22px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              {stepCircle(s3, 3)}
              <span style={{ fontSize: '13px', fontWeight: s3 !== 'idle' ? 700 : 500 }}>Accepted</span>
            </div>
          </div>

          {/* STATE A: Pending / Awaiting Response (Figure 39 & 42) */}
          {effectiveStatus === 'pending' && (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
              <div className="radar-wrap" aria-hidden="true">
                <div className="radar-ring radar-ring-1" />
                <div className="radar-ring radar-ring-2" />
                <div className="radar-core">
                  <Icon name="drop" size={28} filled />
                </div>
              </div>
              <h2 className="state-heading">Request sent. Awaiting response.</h2>
              <p className="caption-text">Alerting eligible donors nearby...</p>

              {forceRefreshError && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px', textAlign: 'start' }}>
                  <div className="banner banner-error" role="alert">
                    <Icon name="warn" size={20} />
                    <span>Could not update the status. Pull down to try again.</span>
                  </div>
                  <button type="button" className="btn btn-primary" onClick={onClearRefreshError}>
                    <Icon name="refresh" size={20} />
                    <span>Try Again</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STATE B: Donor Accepted (Figure 40) */}
          {effectiveStatus === 'accepted' && (
            <div
              className="card"
              style={{
                background: 'var(--success-bg)',
                borderColor: 'var(--success-bg)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <span
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'var(--success)',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  HA
                </span>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 700 }}>Donor accepted: Hamza A.</div>
                  <div className="caption-text" style={{ color: 'var(--text)' }}>
                    2.4 km away. About 15 minutes.
                  </div>
                </div>
              </div>

              <a
                href="tel:03001234567"
                className="btn btn-primary"
                style={{ textDecoration: 'none' }}
                onClick={(e) => {
                  e.preventDefault();
                  onShowToast('Opening phone dialer: 0300-1234567 (Hamza A.)');
                }}
              >
                <Icon name="phone" size={20} />
                <span>Call Donor</span>
              </a>
            </div>
          )}

          {/* STATE C: Offline Waiting (Figure 41) */}
          {effectiveStatus === 'offline' && (
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', marginTop: '12px' }}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: '50%',
                  background: 'var(--warning-bg)',
                  color: 'var(--warning-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="wifioff" size={38} />
              </div>
              <h2 className="state-heading">Waiting for a connection</h2>
              <p className="caption-text" style={{ maxWidth: '280px' }}>
                Your request is saved on this phone. You can also send it by SMS now.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: '8px' }}
                onClick={() => onShowToast('Opening SMS app with pre-filled emergency request.')}
              >
                <Icon name="sms" size={20} />
                <span>Send via SMS</span>
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '12px' }}>
          <button type="button" className="btn-text" onClick={() => setShowCancelDialog(true)}>
            Cancel Request
          </button>
        </div>
      </main>

      {showCancelDialog && (
        <ConfirmDialog
          title="Cancel this request?"
          message="Donors will no longer be alerted."
          primaryLabel="Keep Request"
          secondaryLabel="Cancel Request"
          onPrimary={() => setShowCancelDialog(false)}
          onSecondary={() => {
            setShowCancelDialog(false);
            onCancelRequest();
          }}
        />
      )}
    </>
  );
}