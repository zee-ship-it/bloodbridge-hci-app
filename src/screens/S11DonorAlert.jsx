import React, { useState } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, ConfirmDialog } from '../components/Layout';
import { ROMAN_HINTS } from '../data/translations';

function VectorMapTile({ hospitalLabel }) {
  return (
    <div
      style={{
        position: 'relative',
        height: '220px',
        background: '#EDF2EB',
        borderRadius: 'var(--radius-card)',
        overflow: 'hidden',
        flexShrink: 0,
      }}
      aria-label={`Map showing ${hospitalLabel}`}
    >
      <svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="none" aria-hidden="true">
        <rect width="360" height="220" fill="#EBF1E8" />
        {/* Parks / blocks */}
        <rect x="200" y="16" width="90" height="58" rx="10" fill="#CFE2D2" />
        <rect x="16" y="138" width="76" height="54" rx="10" fill="#D8D6E8" />
        {/* Roads */}
        <path d="M-10 130 Q 160 110 370 155" stroke="#FFFFFF" strokeWidth="14" fill="none" />
        <path d="M140 -10 L 118 230" stroke="#FFFFFF" strokeWidth="12" fill="none" />
        <path d="M125 122 L 365 70" stroke="#FFFFFF" strokeWidth="10" fill="none" />
      </svg>

      {/* Donor blue location dot */}
      <div
        style={{
          position: 'absolute',
          top: '56px',
          left: '64px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: 'var(--secondary)',
          border: '3px solid #FFFFFF',
          boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
        }}
      />

      {/* Hospital red pin + pill */}
      <div
        style={{
          position: 'absolute',
          top: '86px',
          right: '58px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'var(--primary)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(179,37,30,0.35)',
          }}
        >
          <Icon name="hospital" size={22} />
        </div>
        <span
          style={{
            background: '#FFFFFF',
            color: 'var(--text)',
            fontSize: '12px',
            fontWeight: 700,
            padding: '4px 12px',
            borderRadius: '99px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          }}
        >
          {hospitalLabel}
        </span>
      </div>
    </div>
  );
}

export default function S11DonorAlert({
  t,
  langMode,
  onToggleLang,
  alert,
  isCooldownBlocked,
  nextEligibleDateText,
  onBack,
  onDismissAlert,
  onAcceptedAlert,
  onCancelAcceptance,
  onShowToast,
}) {
  const [phase, setPhase] = useState(
    alert?.status === 'fulfilled'
      ? 'fulfilled'
      : alert?.status === 'accepted'
      ? 'accepted'
      : 'ideal'
  ); // 'ideal' | 'verifying' | 'blocked' | 'accepted' | 'fulfilled'
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const showRoman = langMode === 'roman';

  const item = alert || {
    id: 'req-4821',
    status: 'critical',
    bloodGroup: 'B+',
    units: 2,
    hospital: 'Allied Hospital, Jail Road',
    shortHospital: 'Allied Hospital',
    ward: 'Surgical ICU',
    distance: '2.1 km',
    requesterPhone: '0300-7654321',
  };

  const handleAccept = () => {
    setPhase('verifying');
    setTimeout(() => {
      if (isCooldownBlocked) {
        setPhase('blocked');
      } else {
        setPhase('accepted');
        onAcceptedAlert(item.id);
      }
    }, 1100);
  };

  // ALREADY FULFILLED STATE (Figure 47)
  if (phase === 'fulfilled') {
    return (
      <>
        <AppBar title={t.emergencyAlert} onBack={onBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />
        <main className="screen-body" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                background: '#E4E0DF',
                color: 'var(--text)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-input)',
                fontWeight: 700,
                fontSize: '14px',
              }}
            >
              REQUEST CLOSED · {item.bloodGroup} BLOOD ({item.units} {item.units === 1 ? 'UNIT' : 'UNITS'})
            </div>

            <div className="banner banner-success">
              <Icon name="checkc" size={20} />
              <span>This request has already been fulfilled by another donor. Thank you for being ready.</span>
            </div>

            <div style={{ textAlign: 'center', marginTop: '36px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="heart" size={36} filled />
              </div>
              <h2 className="state-heading">Thank you for being ready</h2>
              <p className="caption-text" style={{ maxWidth: '260px' }}>
                We will alert you when someone near you needs {item.bloodGroup}.
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={onBack}>
            Back to Alerts
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <AppBar title={t.emergencyAlert} onBack={onBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body" style={{ gap: '12px' }}>
        {/* Urgency Banner */}
        <div
          style={{
            background: 'var(--primary)',
            color: '#FFFFFF',
            padding: '12px 14px',
            borderRadius: 'var(--radius-input)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 700,
            fontSize: '13.5px',
          }}
        >
          <Icon name="warn" size={18} />
          <span>
            CRITICAL EMERGENCY · {item.bloodGroup} BLOOD ({item.units} {item.units === 1 ? 'UNIT' : 'UNITS'})
          </span>
        </div>

        {/* Version B: Map First */}
        <VectorMapTile hospitalLabel={item.shortHospital} />

        {/* Bottom Details Sheet */}
        <section
          className="card"
          style={{
            marginTop: '-24px',
            zIndex: 5,
            borderRadius: '22px 22px 16px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            boxShadow: '0 -4px 16px rgba(0,0,0,0.06)',
          }}
        >
          <div style={{ width: 42, height: 4, borderRadius: 99, background: 'var(--border)', margin: '0 auto' }} />

          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700 }}>{item.hospital}</h2>
            <p className="caption-text" style={{ marginTop: '2px', fontSize: '15px' }}>
              Ward: {item.ward}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="chip chip-new">
              <Icon name="pin" size={14} />
              <span>About {item.distance} away</span>
            </span>
            <span className="chip chip-primary-tint">
              <Icon name="drop" size={14} />
              <span>{item.units} {item.units === 1 ? 'unit' : 'units'} needed</span>
            </span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--divider)' }} />

          {/* IDEAL OR VERIFYING (Figures 43 & 44) */}
          {(phase === 'ideal' || phase === 'verifying') && (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                <span style={{ marginTop: '2px', flexShrink: 0 }}>
                  <Icon name="lock" size={16} />
                </span>
                <span>Your phone number is masked until you tap I Can Help.</span>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={phase === 'verifying'}
                onClick={handleAccept}
              >
                {phase === 'verifying' ? (
                  <>
                    <span className="spinner" />
                    <span>Checking if you can donate...</span>
                  </>
                ) : (
                  <>
                    <Icon name="heart" size={20} />
                    <span>{t.iCanHelp}</span>
                  </>
                )}
              </button>
              {showRoman && phase === 'ideal' && (
                <span className="helper-roman" style={{ textAlign: 'center', marginTop: '-6px' }}>
                  {ROMAN_HINTS.iCanHelp}
                </span>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                disabled={phase === 'verifying'}
                onClick={() => onDismissAlert(item.id)}
              >
                <span>{t.dismiss}</span>
              </button>
            </>
          )}

          {/* COOLDOWN BLOCKED (Figure 45) */}
          {phase === 'blocked' && (
            <>
              <div
                className="banner banner-error"
                role="alert"
                style={{ flexDirection: 'column', gap: '6px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '16px' }}>
                  <Icon name="warn" size={20} />
                  <span>You cannot donate yet</span>
                </div>
                <p style={{ color: 'var(--text)', fontSize: '14px' }}>
                  Your next eligible date is {nextEligibleDateText}. Donating too early can harm you.
                </p>
              </div>

              <button type="button" className="btn btn-primary" disabled>
                <Icon name="heart" size={20} />
                <span>{t.iCanHelp}</span>
              </button>

              <button type="button" className="btn btn-secondary" onClick={() => onDismissAlert(item.id)}>
                <span>{t.dismiss}</span>
              </button>
            </>
          )}

          {/* ACCEPTED CONFIRMATION (Figure 46) */}
          {phase === 'accepted' && (
            <>
              <div className="banner banner-success" style={{ alignItems: 'flex-start' }}>
                <Icon name="checkc" size={22} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '16px' }}>You are on your way</div>
                  <div style={{ color: 'var(--text)', fontSize: '14px', marginTop: '2px' }}>
                    Thank you. The family has been told you are coming.
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onShowToast(`Opening dialer for Requester: ${item.requesterPhone}`)}
              >
                <Icon name="phone" size={20} />
                <span>Call Requester ({item.requesterPhone})</span>
              </button>

              <button type="button" className="btn-text" onClick={() => setShowCancelDialog(true)}>
                I Cannot Come After All
              </button>
            </>
          )}
        </section>
      </main>

      {showCancelDialog && (
        <ConfirmDialog
          title="Cannot come after all?"
          message="The request will reopen immediately for other nearby donors."
          primaryLabel="Keep Going"
          secondaryLabel="Cancel Acceptance"
          onPrimary={() => setShowCancelDialog(false)}
          onSecondary={() => {
            setShowCancelDialog(false);
            setPhase('ideal');
            onCancelAcceptance(item.id);
            onShowToast('The family has been told. Thank you for letting us know.');
          }}
        />
      )}
    </>
  );
}