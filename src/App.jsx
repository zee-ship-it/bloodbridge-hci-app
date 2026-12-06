import React, { useState } from 'react';
import { TRANSLATIONS } from './data/translations';
import { INITIAL_ALERTS } from './data/mockData';
import { Snackbar } from './components/Layout';
import S4Home from './screens/S4Home';
import S9RequestForm from './screens/S9RequestForm';
import S10TrackRequest from './screens/S10TrackRequest';

export default function App() {
  const [screen, setScreen] = useState('S4');
  const [langMode, setLangMode] = useState(() => localStorage.getItem('bb_lang') || 'en');
  const [isOffline, setIsOffline] = useState(false);
  const [isHomeLoading, setIsHomeLoading] = useState(false);
  const [s10RefreshError, setS10RefreshError] = useState(false);
  const [isRegisteredDonor] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const [alerts] = useState(INITIAL_ALERTS);
  const [toast, setToast] = useState(null);

  const t = langMode === 'ur' ? TRANSLATIONS.ur : TRANSLATIONS.en;
  const unreadAlerts = alerts.filter((a) => a.status === 'critical' && a.isNew).length;

  const showToast = (message, actionLabel = null, onAction = null) => {
    setToast({ message, actionLabel, onAction });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4500);
  };

  const handleToggleLang = () => {
    const next = langMode === 'ur' ? 'en' : 'ur';
    setLangMode(next);
    localStorage.setItem('bb_lang', next);
  };

  return (
    <div className="app-outer">
      {/* Quick Testing / Demo Toolbar (Outside Phone Frame) */}
      <div className="demo-bar">
        <div className="demo-bar-header">
          <strong>BloodBridge Demo Controls (Screen: {screen})</strong>
          <span className="caption-text">390 × 844 Mobile-First Frame</span>
        </div>
        <div className="demo-pills">
          <button type="button" className={`demo-pill ${isOffline ? 'active' : ''}`} onClick={() => setIsOffline(!isOffline)}>
            Offline: {isOffline ? 'ON' : 'OFF'}
          </button>
          <button type="button" className={`demo-pill ${isHomeLoading ? 'active' : ''}`} onClick={() => setIsHomeLoading(!isHomeLoading)}>
            S4 Loading
          </button>
          <button type="button" className={`demo-pill ${s10RefreshError ? 'active' : ''}`} onClick={() => { setScreen('S10'); setS10RefreshError(!s10RefreshError); }}>
            S10 Refresh Error
          </button>
          <button type="button" className="demo-pill" onClick={() => setLangMode(langMode === 'roman' ? 'en' : 'roman')}>
            Roman Urdu: {langMode === 'roman' ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 390 x 844 Mobile Frame */}
      <div className="phone-frame" dir={langMode === 'ur' ? 'rtl' : 'ltr'}>
        {screen === 'S4' && (
          <S4Home
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            isOffline={isOffline}
            isHomeLoading={isHomeLoading}
            isRegisteredDonor={isRegisteredDonor}
            activeRequest={activeRequest}
            unreadAlerts={unreadAlerts}
            onNavigate={setScreen}
            onOpenStockSearch={() => setScreen('S7')}
          />
        )}

        {screen === 'S9' && (
          <S9RequestForm
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            isOffline={isOffline}
            onBackHome={() => setScreen('S4')}
            onRequestSent={(req) => {
              setActiveRequest(req);
              setScreen('S10');
            }}
            onShowToast={showToast}
          />
        )}

        {screen === 'S10' && (
          <S10TrackRequest
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            isOffline={isOffline}
            request={activeRequest}
            forceRefreshError={s10RefreshError}
            onClearRefreshError={() => setS10RefreshError(false)}
            onBackHome={() => setScreen('S4')}
            onDonorAccepted={() =>
              setActiveRequest((prev) => (prev ? { ...prev, status: 'accepted' } : prev))
            }
            onCancelRequest={() => {
              setActiveRequest(null);
              setScreen('S4');
              showToast('Request cancelled.');
            }}
            onShowToast={showToast}
          />
        )}

        {!['S4', 'S9', 'S10'].includes(screen) && (
          <main className="screen-body" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <h2 className="state-heading">Screen {screen} — Coming in Next Milestone</h2>
            <button type="button" className="btn btn-primary" onClick={() => setScreen('S4')}>
              Back to Home (S4)
            </button>
          </main>
        )}

        <Snackbar
          message={toast?.message}
          actionLabel={toast?.actionLabel}
          onAction={toast?.onAction}
        />
      </div>
    </div>
  );
}