import React, { useState } from 'react';
import { TRANSLATIONS } from './data/translations';
import { INITIAL_ALERTS } from './data/mockData';
import { Snackbar } from './components/Layout';
import S4Home from './screens/S4Home';
import S9RequestForm from './screens/S9RequestForm';
import S10TrackRequest from './screens/S10TrackRequest';
import S7Search from './screens/S7Search';
import S8Results from './screens/S8Results';
import S16Alerts from './screens/S16Alerts';
import S11DonorAlert from './screens/S11DonorAlert';

export default function App() {
  const [screen, setScreen] = useState('S4');
  const [langMode, setLangMode] = useState(() => localStorage.getItem('bb_lang') || 'en');
  const [isOffline, setIsOffline] = useState(false);
  const [isHomeLoading, setIsHomeLoading] = useState(false);
  const [s10RefreshError, setS10RefreshError] = useState(false);
  const [s8ForceState, setS8ForceState] = useState(null); // null | 'loading' | 'empty' | 'error'
  const [s16ForceEmpty, setS16ForceEmpty] = useState(false);
  const [isCooldownBlocked, setIsCooldownBlocked] = useState(false);

  const [isRegisteredDonor] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const [searchFilters, setSearchFilters] = useState({
    mode: 'stock',
    bloodGroup: 'B+',
    location: 'Faisalabad (All Hospitals)',
  });
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [selectedAlertId, setSelectedAlertId] = useState('req-4821');
  const [toast, setToast] = useState(null);

  const t = langMode === 'ur' ? TRANSLATIONS.ur : TRANSLATIONS.en;
  const unreadAlerts = alerts.filter((a) => a.status === 'critical' && a.isNew).length;
  const selectedAlert = alerts.find((a) => a.id === selectedAlertId) || alerts[0];

  const showToast = (message, actionLabel = null, onAction = null) => {
    setToast({ message, actionLabel, onAction });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 5000);
  };

  const handleToggleLang = () => {
    const next = langMode === 'ur' ? 'en' : 'ur';
    setLangMode(next);
    localStorage.setItem('bb_lang', next);
  };

  const handleOpenAlert = (alert) => {
    setSelectedAlertId(alert.id);
    setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, isNew: false } : a)));
    setScreen('S11');
  };

  const handleDismissAlert = (alertId) => {
    const removed = alerts.find((a) => a.id === alertId);
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    setScreen('S16');
    showToast('Alert dismissed.', 'Undo', () => {
      if (removed) {
        setAlerts((prev) => [removed, ...prev]);
        setToast(null);
      }
    });
  };

  return (
    <div className="app-outer">
      {/* Demo Controls Bar (Outside Phone Frame) */}
      <div className="demo-bar">
        <div className="demo-bar-header">
          <strong>BloodBridge Demo Controls (Screen: {screen})</strong>
          <span className="caption-text">390 × 844 Mobile-First Frame</span>
        </div>
        <div className="demo-pills">
          <button type="button" className={`demo-pill ${isOffline ? 'active' : ''}`} onClick={() => setIsOffline(!isOffline)}>
            Offline: {isOffline ? 'ON' : 'OFF'}
          </button>
          <button type="button" className={`demo-pill ${isHomeLoading ? 'active' : ''}`} onClick={() => { setScreen('S4'); setIsHomeLoading(!isHomeLoading); }}>
            S4 Loading
          </button>
          <button type="button" className={`demo-pill ${s8ForceState === 'empty' ? 'active' : ''}`} onClick={() => { setScreen('S8'); setS8ForceState(s8ForceState === 'empty' ? null : 'empty'); }}>
            S8 Empty
          </button>
          <button type="button" className={`demo-pill ${s8ForceState === 'error' ? 'active' : ''}`} onClick={() => { setScreen('S8'); setS8ForceState(s8ForceState === 'error' ? null : 'error'); }}>
            S8 Error
          </button>
          <button type="button" className={`demo-pill ${s10RefreshError ? 'active' : ''}`} onClick={() => { setScreen('S10'); setS10RefreshError(!s10RefreshError); }}>
            S10 Error
          </button>
          <button type="button" className={`demo-pill ${isCooldownBlocked ? 'active' : ''}`} onClick={() => setIsCooldownBlocked(!isCooldownBlocked)}>
            90-Day Cooldown Block: {isCooldownBlocked ? 'ON' : 'OFF'}
          </button>
          <button type="button" className={`demo-pill ${s16ForceEmpty ? 'active' : ''}`} onClick={() => { setScreen('S16'); setS16ForceEmpty(!s16ForceEmpty); }}>
            S16 Empty
          </button>
          <button type="button" className={`demo-pill ${langMode === 'roman' ? 'active' : ''}`} onClick={() => setLangMode(langMode === 'roman' ? 'en' : 'roman')}>
            Roman Urdu: {langMode === 'roman' ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 390 x 844 Phone Frame */}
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
            onOpenStockSearch={() => {
              setSearchFilters((f) => ({ ...f, mode: 'stock' }));
              setScreen('S7');
            }}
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

        {screen === 'S7' && (
          <S7Search
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            unreadAlerts={unreadAlerts}
            filters={searchFilters}
            onUpdateFilters={setSearchFilters}
            onRunSearch={(nextFilters) => {
              setSearchFilters(nextFilters);
              setS8ForceState(null);
              setScreen('S8');
            }}
            onNavigate={setScreen}
          />
        )}

        {screen === 'S8' && (
          <S8Results
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            isOffline={isOffline}
            forceState={s8ForceState}
            onClearForceState={() => setS8ForceState(null)}
            filters={searchFilters}
            unreadAlerts={unreadAlerts}
            onBackToSearch={() => setScreen('S7')}
            onOpenEmergencyRequest={() => setScreen('S9')}
            onNavigate={setScreen}
            onShowToast={showToast}
          />
        )}

        {screen === 'S16' && (
          <S16Alerts
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            alerts={alerts}
            forceEmpty={s16ForceEmpty}
            onOpenAlert={handleOpenAlert}
            onNavigate={setScreen}
          />
        )}

        {screen === 'S11' && (
          <S11DonorAlert
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            alert={selectedAlert}
            isCooldownBlocked={isCooldownBlocked}
            nextEligibleDateText="12 Jan 2027"
            onBack={() => setScreen('S16')}
            onDismissAlert={handleDismissAlert}
            onAcceptedAlert={(id) =>
              setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'accepted' } : a)))
            }
            onCancelAcceptance={(id) =>
              setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'critical' } : a)))
            }
            onShowToast={showToast}
          />
        )}

        {!['S4', 'S9', 'S10', 'S7', 'S8', 'S16', 'S11'].includes(screen) && (
          <main className="screen-body" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <h2 className="state-heading">Screen {screen} — Coming in Milestone 4</h2>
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