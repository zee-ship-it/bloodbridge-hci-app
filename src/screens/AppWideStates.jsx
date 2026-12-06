import React, { useState } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, ConfirmDialog } from '../components/Layout';

export function OnboardingScreen({ t, langMode, onToggleLang, onFinish, onHaveAccount }) {
  const [slide, setSlide] = useState(0);
  const slides = [
    {
      icon: 'drop',
      title: 'Request blood or give blood, fast',
      body: 'Ask for blood in under 90 seconds. Donors near the hospital are alerted. Your phone number stays hidden until a donor says yes.',
    },
    {
      icon: 'hospital',
      title: 'Check live blood bank stock first',
      body: 'See available units and last update times before travelling across the city in an emergency.',
    },
    {
      icon: 'lock',
      title: 'Safe 90-day cooldown & privacy',
      body: 'Donors get automatic recovery tracking and never receive spam calls from public directories.',
    },
  ];

  const current = slides[slide];

  return (
    <>
      <AppBar isHome title={t.brand} langMode={langMode} onToggleLang={onToggleLang} t={t} />
      <main className="screen-body" style={{ justifyContent: 'space-between', textAlign: 'center' }}>
        <div style={{ marginTop: '36px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: 'var(--surface)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={current.icon} size={42} filled={current.icon === 'drop'} />
          </div>
          <h2 className="screen-title" style={{ maxWidth: '280px' }}>{current.title}</h2>
          <p className="body-text" style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
            {current.body}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {slides.map((_, idx) => (
              <span
                key={idx}
                style={{
                  width: idx === slide ? 24 : 8,
                  height: 8,
                  borderRadius: 99,
                  background: idx === slide ? 'var(--primary)' : 'var(--divider)',
                  transition: 'width 0.2s',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => (slide < 2 ? setSlide(slide + 1) : onFinish())}
          >
            {slide < 2 ? 'Get Started' : 'Continue to Login'}
          </button>

          <button type="button" className="btn-text" onClick={onHaveAccount}>
            I already have an account
          </button>
        </div>
      </main>
    </>
  );
}

export function NoInternetScreen({ t, langMode, onToggleLang, onBack, onSendSms, onTryAgain }) {
  return (
    <>
      <AppBar title={t.reqUrgent} onBack={onBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />
      <main className="screen-body" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="banner banner-warning">
            <Icon name="warn" size={20} />
            <span><strong>{t.offlineBanner}</strong></span>
          </div>

          <div style={{ textAlign: 'center', marginTop: '36px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: '50%',
                background: 'var(--surface)',
                color: 'var(--text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="wifioff" size={38} />
            </div>
            <h2 className="state-heading">No internet connection</h2>
            <p className="body-text" style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
              Your request is saved on this phone. You can send it by SMS now, or we will send it when you are back online.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button type="button" className="btn btn-primary" onClick={onSendSms}>
            <Icon name="sms" size={20} />
            <span>Send via SMS</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={onTryAgain}>
            <Icon name="refresh" size={20} />
            <span>Try Again</span>
          </button>
        </div>
      </main>
    </>
  );
}

export function ServerErrorScreen({ t, langMode, onToggleLang, onTryAgain, onGoHome }) {
  return (
    <>
      <AppBar isHome title={t.brand} langMode={langMode} onToggleLang={onToggleLang} t={t} />
      <main className="screen-body" style={{ justifyContent: 'space-between', textAlign: 'center' }}>
        <div style={{ marginTop: '56px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: 92,
              height: 92,
              borderRadius: '50%',
              background: 'var(--surface)',
              color: 'var(--text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="cloudx" size={40} />
          </div>
          <h2 className="state-heading" style={{ maxWidth: '280px' }}>Something went wrong on our side</h2>
          <p className="body-text" style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
            We could not reach BloodBridge just now. Nothing you entered was lost. Please try again in a moment.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button type="button" className="btn btn-primary" onClick={onTryAgain}>
            <Icon name="refresh" size={20} />
            <span>Try Again</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={onGoHome}>
            <Icon name="home" size={20} />
            <span>Go to Home</span>
          </button>
        </div>
      </main>
    </>
  );
}

export function PermissionDeniedScreen({ t, langMode, onToggleLang, onBack, onOpenSettings, onContinue }) {
  return (
    <>
      <AppBar title="Allow Access" onBack={onBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />
      <main className="screen-body" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <h2 className="screen-title">Two settings are turned off</h2>
            <p className="caption-text" style={{ marginTop: '4px', fontSize: '15px' }}>
              The app still works without them, but some help will be missing.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span style={{ color: 'var(--primary)', marginTop: '2px' }}>
              <Icon name="pin" size={22} />
            </span>
            <div>
              <div className="subheading">Location is off</div>
              <p className="caption-text" style={{ marginTop: '4px' }}>
                We use it only to show how far the hospital is. You can still choose the hospital from the list.
              </p>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span style={{ color: 'var(--primary)', marginTop: '2px' }}>
              <Icon name="bell" size={22} />
            </span>
            <div>
              <div className="subheading">Notifications are off</div>
              <p className="caption-text" style={{ marginTop: '4px' }}>
                You may miss emergency alerts. Turn on SMS alerts in Settings if you prefer.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button type="button" className="btn btn-primary" onClick={onOpenSettings}>
            Open Phone Settings
          </button>
          <button type="button" className="btn-text" onClick={onContinue}>
            Continue Without Them
          </button>
        </div>
      </main>
    </>
  );
}

export function SessionExpiredDialog({ onLogInAgain, onNotNow }) {
  return (
    <ConfirmDialog
      icon="lock"
      title="You were signed out"
      message="For your safety, your session ended. Log in again to carry on. Any request you started is saved on this phone."
      primaryLabel="Log In Again"
      secondaryLabel="Not Now"
      onPrimary={onLogInAgain}
      onSecondary={onNotNow}
    />
  );
}