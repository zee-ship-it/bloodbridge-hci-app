import React, { useState, useMemo } from 'react';
import { TRANSLATIONS } from './data/translations';
import { INITIAL_ALERTS } from './data/mockData';
import { Snackbar, ConfirmDialog } from './components/Layout';
import S3Login from './screens/S3Login';
import S4Home from './screens/S4Home';
import S5BecomeDonor from './screens/S5BecomeDonor';
import S6Profile from './screens/S6Profile';
import S7Search from './screens/S7Search';
import S8Results from './screens/S8Results';
import S9RequestForm from './screens/S9RequestForm';
import S10TrackRequest from './screens/S10TrackRequest';
import S11DonorAlert from './screens/S11DonorAlert';
import S16Alerts from './screens/S16Alerts';
import S18Settings from './screens/S18Settings';
import {
  OnboardingScreen,
  NoInternetScreen,
  ServerErrorScreen,
  PermissionDeniedScreen,
  SessionExpiredDialog,
} from './screens/AppWideStates';

const ACCOUNTS_KEY = 'bb_accounts';

const MATCHED_DONORS_BY_GROUP = {
  'A+': { name: 'Usman R.', initials: 'UR', distance: '1.9 km away', eta: 'About 12 minutes', phone: '0301-4455661' },
  'A−': { name: 'Ayesha M.', initials: 'AM', distance: '3.1 km away', eta: 'About 18 minutes', phone: '0321-8899112' },
  'B+': { name: 'Hamza A.', initials: 'HA', distance: '2.4 km away', eta: 'About 15 minutes', phone: '0300-1234567' },
  'B−': { name: 'Saad T.', initials: 'ST', distance: '2.9 km away', eta: 'About 16 minutes', phone: '0333-7744221' },
  'AB+': { name: 'Fatima Z.', initials: 'FZ', distance: '2.2 km away', eta: 'About 14 minutes', phone: '0312-9988334' },
  'AB−': { name: 'Bilal K.', initials: 'BK', distance: '3.5 km away', eta: 'About 20 minutes', phone: '0345-6622119' },
  'O+': { name: 'Hassan N.', initials: 'HN', distance: '1.6 km away', eta: 'About 10 minutes', phone: '0302-5511998' },
  'O−': { name: 'Zain A.', initials: 'ZA', distance: '2.7 km away', eta: 'About 15 minutes', phone: '0315-3344770' },
};

function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
}

function computeCooldown(donor, forceBlocked) {
  if (forceBlocked) {
    return { isResting: true, daysLeft: 62, dayNumber: 28, nextDateText: '12 Jan 2027' };
  }
  if (!donor || donor.neverDonated || !donor.lastDonationDate) {
    return { isResting: false, daysLeft: 0, dayNumber: 90, nextDateText: 'Eligible now' };
  }
  const last = new Date(donor.lastDonationDate);
  const next = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000);
  const diffDays = Math.ceil((next.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) {
    return { isResting: false, daysLeft: 0, dayNumber: 90, nextDateText: 'Eligible now' };
  }
  const nextDateText = next.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return {
    isResting: true,
    daysLeft: diffDays,
    dayNumber: Math.max(1, 90 - diffDays),
    nextDateText,
  };
}

export default function App() {
  const [accounts, setAccounts] = useState(loadAccounts);
  const [loggedInPhone, setLoggedInPhone] = useState(() => localStorage.getItem('bb_phone') || '');

  // Proper Auth Launch Rule: Logged-out starts on S3 Login; Logged-in starts on S4 Home
  const [screen, setScreen] = useState(() => (localStorage.getItem('bb_phone') ? 'S4' : 'S3'));
  const [appStateOverlay, setAppStateOverlay] = useState(null);
  const [showDemoBar, setShowDemoBar] = useState(true);
  const [showNewUserRolePrompt, setShowNewUserRolePrompt] = useState(false);

  const [langMode, setLangMode] = useState(() => localStorage.getItem('bb_lang') || 'en');
  const [smsFallback, setSmsFallback] = useState(() => localStorage.getItem('bb_sms') !== 'false');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [loginBanner, setLoginBanner] = useState('');

  const [isOffline, setIsOffline] = useState(false);
  const [isHomeLoading, setIsHomeLoading] = useState(false);
  const [s10RefreshError, setS10RefreshError] = useState(false);
  const [s8ForceState, setS8ForceState] = useState(null);
  const [s16ForceEmpty, setS16ForceEmpty] = useState(false);
  const [s6EmptyHistory, setS6EmptyHistory] = useState(false);
  const [forceCooldownBlock, setForceCooldownBlock] = useState(false);

  const [activeRequest, setActiveRequest] = useState(null);
  const [searchFilters, setSearchFilters] = useState({
    mode: 'stock',
    bloodGroup: 'B+',
    location: 'Faisalabad (All Hospitals)',
  });
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [selectedAlertId, setSelectedAlertId] = useState('req-4821');
  const [toast, setToast] = useState(null);

  // Active user's profile is strictly tied to loggedInPhone (never leaks across numbers)
  const currentAccount = loggedInPhone ? accounts[loggedInPhone] || null : null;
  const donorProfile = currentAccount?.donorProfile || null;

  const t = langMode === 'ur' ? TRANSLATIONS.ur : TRANSLATIONS.en;
  const unreadAlerts = alerts.filter((a) => a.status === 'critical' && a.isNew).length;
  const selectedAlert = alerts.find((a) => a.id === selectedAlertId) || alerts[0];

  const cooldownInfo = useMemo(
    () => computeCooldown(donorProfile, forceCooldownBlock),
    [donorProfile, forceCooldownBlock]
  );

  const showToast = (message, actionLabel = null, onAction = null) => {
    setToast({ message, actionLabel, onAction });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 5000);
  };

  const handleSetLangMode = (mode) => {
    setLangMode(mode);
    localStorage.setItem('bb_lang', mode);
  };

  const handleToggleLang = () => {
    handleSetLangMode(langMode === 'ur' ? 'en' : 'ur');
  };

  // Login creates a fresh account entry if this phone number is new, or restores existing one
  const handleLoginSuccess = (phone) => {
    const isBrandNewUser = !accounts[phone];
    if (isBrandNewUser) {
      const updated = {
        ...accounts,
        [phone]: { donorProfile: null, createdAt: new Date().toISOString() },
      };
      setAccounts(updated);
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
    }

    setLoggedInPhone(phone);
    localStorage.setItem('bb_phone', phone);
    setLoginBanner('');
    setScreen('S4');

    if (isBrandNewUser) {
      setShowNewUserRolePrompt(true);
    } else {
      const existingName = accounts[phone]?.donorProfile?.name;
      showToast(existingName ? `Welcome back, ${existingName}.` : `Signed in with ${phone}`);
    }
  };

  // Saves donor details ONLY under the currently logged-in phone number
  const handleSaveDonor = (profile) => {
    const targetPhone = loggedInPhone || 'guest';
    const updated = {
      ...accounts,
      [targetPhone]: {
        ...(accounts[targetPhone] || {}),
        donorProfile: profile,
      },
    };
    setAccounts(updated);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
    if (!loggedInPhone) {
      setLoggedInPhone(targetPhone);
      localStorage.setItem('bb_phone', targetPhone);
    }
  };

  const handleToggleAlerts = () => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    if (!next) {
      showToast('Emergency alerts are off.', 'Undo', () => {
        setAlertsEnabled(true);
        setToast(null);
      });
    } else {
      showToast('Emergency alerts are on.');
    }
  };

  const handleRequestSent = (req) => {
    setActiveRequest(req);
    const newAlert = {
      id: `req-${req.id}`,
      status: 'critical',
      isNew: true,
      bloodGroup: req.bloodGroup,
      units: req.units,
      hospital: req.hospital,
      shortHospital: req.hospital.split(',')[0],
      ward: req.wardNote || 'Emergency Ward',
      distance: '1.5 km',
      timeAgo: 'Just now',
      requesterPhone: req.requesterPhone || loggedInPhone || '0300-7654321',
    };
    setAlerts((prev) => [newAlert, ...prev]);
    setScreen('S10');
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

  const handleAcceptedAlert = (alertId) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status: 'accepted' } : a)));

    if (activeRequest && `req-${activeRequest.id}` === alertId) {
      const donorName = donorProfile?.name || 'Registered Donor';
      const initials = donorName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      setActiveRequest((prev) =>
        prev
          ? {
              ...prev,
              status: 'accepted',
              acceptedDonor: {
                name: donorName,
                initials,
                distance: '1.5 km away',
                eta: 'About 10 minutes',
                phone: loggedInPhone || '0300-1234567',
              },
            }
          : prev
      );
    }
  };

  const handleCancelAcceptance = (alertId) => {
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status: 'critical' } : a)));
    if (activeRequest && `req-${activeRequest.id}` === alertId) {
      setActiveRequest((prev) => (prev ? { ...prev, status: 'pending', acceptedDonor: null } : prev));
    }
  };

  const handleLogOut = () => {
    localStorage.removeItem('bb_phone');
    setLoggedInPhone('');
    setActiveRequest(null);
    setShowNewUserRolePrompt(false);
    setLoginBanner('You have been logged out.');
    setScreen('S3');
  };

  return (
    <div className="app-outer">
      {showDemoBar ? (
        <div className="demo-bar">
          <div className="demo-bar-header">
            <strong>
              Demo Controls ({appStateOverlay || screen} · {loggedInPhone ? `User: ${loggedInPhone}` : 'Signed Out'})
            </strong>
            <button type="button" className="demo-pill" onClick={() => setShowDemoBar(false)}>
              Hide Bar (Clean Screenshot)
            </button>
          </div>
          <div className="demo-pills">
            <button type="button" className="demo-pill" onClick={() => { setAppStateOverlay(null); setScreen('S3'); }}>S3 Login</button>
            <button type="button" className="demo-pill" onClick={() => { setAppStateOverlay(null); setScreen('S4'); }}>S4 Home</button>
            <button type="button" className="demo-pill" onClick={() => { setAppStateOverlay(null); setScreen('S9'); }}>S9 Request</button>
            <button type="button" className="demo-pill" onClick={() => { setAppStateOverlay(null); setScreen('S10'); }}>S10 Track</button>
            <button type="button" className="demo-pill" onClick={() => { setAppStateOverlay(null); setScreen('S8'); setS8ForceState(null); }}>S8 Stock</button>
            <button type="button" className="demo-pill" onClick={() => { setAppStateOverlay(null); setScreen('S11'); }}>S11 Alert</button>
            <button type="button" className={`demo-pill ${isOffline ? 'active' : ''}`} onClick={() => setIsOffline(!isOffline)}>
              Offline: {isOffline ? 'ON' : 'OFF'}
            </button>
            <button type="button" className={`demo-pill ${isHomeLoading ? 'active' : ''}`} onClick={() => { setAppStateOverlay(null); setScreen('S4'); setIsHomeLoading(!isHomeLoading); }}>
              S4 Loading
            </button>
            <button type="button" className={`demo-pill ${s8ForceState === 'empty' ? 'active' : ''}`} onClick={() => { setAppStateOverlay(null); setScreen('S8'); setS8ForceState(s8ForceState === 'empty' ? null : 'empty'); }}>
              S8 Empty
            </button>
            <button type="button" className={`demo-pill ${s8ForceState === 'error' ? 'active' : ''}`} onClick={() => { setAppStateOverlay(null); setScreen('S8'); setS8ForceState(s8ForceState === 'error' ? null : 'error'); }}>
              S8 Error
            </button>
            <button type="button" className={`demo-pill ${s10RefreshError ? 'active' : ''}`} onClick={() => { setAppStateOverlay(null); setScreen('S10'); setS10RefreshError(!s10RefreshError); }}>
              S10 Error
            </button>
            <button type="button" className={`demo-pill ${forceCooldownBlock ? 'active' : ''}`} onClick={() => setForceCooldownBlock(!forceCooldownBlock)}>
              90-Day Block: {forceCooldownBlock ? 'ON' : 'OFF'}
            </button>
            <button type="button" className={`demo-pill ${s16ForceEmpty ? 'active' : ''}`} onClick={() => { setAppStateOverlay(null); setScreen('S16'); setS16ForceEmpty(!s16ForceEmpty); }}>
              S16 Empty
            </button>
            <button type="button" className={`demo-pill ${s6EmptyHistory ? 'active' : ''}`} onClick={() => { setAppStateOverlay(null); setScreen('S6'); setS6EmptyHistory(!s6EmptyHistory); }}>
              S6 Empty History
            </button>
            <button type="button" className={`demo-pill ${appStateOverlay === 'onboarding' ? 'active' : ''}`} onClick={() => setAppStateOverlay(appStateOverlay === 'onboarding' ? null : 'onboarding')}>
              Onboarding
            </button>
            <button type="button" className={`demo-pill ${appStateOverlay === 'offline' ? 'active' : ''}`} onClick={() => setAppStateOverlay(appStateOverlay === 'offline' ? null : 'offline')}>
              No Internet State
            </button>
            <button type="button" className={`demo-pill ${appStateOverlay === 'server' ? 'active' : ''}`} onClick={() => setAppStateOverlay(appStateOverlay === 'server' ? null : 'server')}>
              Server Error
            </button>
            <button type="button" className={`demo-pill ${appStateOverlay === 'session' ? 'active' : ''}`} onClick={() => setAppStateOverlay(appStateOverlay === 'session' ? null : 'session')}>
              Session Expired
            </button>
            <button type="button" className={`demo-pill ${appStateOverlay === 'permission' ? 'active' : ''}`} onClick={() => setAppStateOverlay(appStateOverlay === 'permission' ? null : 'permission')}>
              Permissions Off
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="demo-pill" onClick={() => setShowDemoBar(true)}>
          Show Demo Controls
        </button>
      )}

      <div className="phone-frame" dir={langMode === 'ur' ? 'rtl' : 'ltr'}>
        {appStateOverlay === 'onboarding' && (
          <OnboardingScreen
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            onFinish={() => { setAppStateOverlay(null); setScreen('S3'); }}
            onHaveAccount={() => { setAppStateOverlay(null); setScreen('S3'); }}
          />
        )}

        {appStateOverlay === 'offline' && (
          <NoInternetScreen
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            onBack={() => setAppStateOverlay(null)}
            onSendSms={() => {
              setAppStateOverlay(null);
              showToast('Opening SMS app with saved emergency request.');
            }}
            onTryAgain={() => {
              setAppStateOverlay(null);
              showToast('Connection restored.');
            }}
          />
        )}

        {appStateOverlay === 'server' && (
          <ServerErrorScreen
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            onTryAgain={() => {
              setAppStateOverlay(null);
              showToast('Retrying request...');
            }}
            onGoHome={() => {
              setAppStateOverlay(null);
              setScreen('S4');
            }}
          />
        )}

        {appStateOverlay === 'permission' && (
          <PermissionDeniedScreen
            t={t}
            langMode={langMode}
            onToggleLang={handleToggleLang}
            onBack={() => setAppStateOverlay(null)}
            onOpenSettings={() => showToast('Opening device settings...')}
            onContinue={() => setAppStateOverlay(null)}
          />
        )}

        {!['onboarding', 'offline', 'server', 'permission'].includes(appStateOverlay) && (
          <>
            {screen === 'S3' && (
              <S3Login
                t={t}
                langMode={langMode}
                onToggleLang={handleToggleLang}
                initialBanner={loginBanner}
                onLoginSuccess={handleLoginSuccess}
              />
            )}

            {screen === 'S4' && (
              <S4Home
                t={t}
                langMode={langMode}
                onToggleLang={handleToggleLang}
                isOffline={isOffline}
                isHomeLoading={isHomeLoading}
                isRegisteredDonor={Boolean(donorProfile)}
                activeRequest={activeRequest}
                unreadAlerts={unreadAlerts}
                onNavigate={setScreen}
                onOpenStockSearch={() => {
                  setSearchFilters((f) => ({ ...f, mode: 'stock' }));
                  setScreen('S7');
                }}
              />
            )}

            {screen === 'S5' && (
              <S5BecomeDonor
                t={t}
                langMode={langMode}
                onToggleLang={handleToggleLang}
                existingDonor={donorProfile}
                onBack={() => setScreen('S4')}
                onSaveDonor={handleSaveDonor}
                onGoProfile={() => setScreen('S6')}
                onGoHome={() => setScreen('S4')}
              />
            )}

            {screen === 'S6' && (
              <S6Profile
                t={t}
                langMode={langMode}
                onToggleLang={handleToggleLang}
                donorProfile={donorProfile}
                loggedInPhone={loggedInPhone}
                alertsEnabled={alertsEnabled}
                onToggleAlerts={handleToggleAlerts}
                cooldownInfo={cooldownInfo}
                showEmptyHistory={s6EmptyHistory}
                unreadAlerts={unreadAlerts}
                onNavigate={setScreen}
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

            {screen === 'S9' && (
              <S9RequestForm
                t={t}
                langMode={langMode}
                onToggleLang={handleToggleLang}
                isOffline={isOffline}
                loggedInPhone={loggedInPhone}
                onBackHome={() => setScreen('S4')}
                onRequestSent={handleRequestSent}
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
                  setActiveRequest((prev) => {
                    if (!prev || prev.status === 'accepted') return prev;
                    const matched =
                      MATCHED_DONORS_BY_GROUP[prev.bloodGroup] || MATCHED_DONORS_BY_GROUP['B+'];
                    return { ...prev, status: 'accepted', acceptedDonor: matched };
                  })
                }
                onCancelRequest={() => {
                  if (activeRequest) {
                    setAlerts((prev) => prev.filter((a) => a.id !== `req-${activeRequest.id}`));
                  }
                  setActiveRequest(null);
                  setScreen('S4');
                  showToast('Request cancelled.');
                }}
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
                isLoggedIn={Boolean(loggedInPhone)}
                isRegisteredDonor={Boolean(donorProfile)}
                isCooldownBlocked={cooldownInfo.isResting}
                nextEligibleDateText={cooldownInfo.nextDateText}
                onRequireAuth={() => {
                  setLoginBanner('Log in first to accept an emergency alert.');
                  setScreen('S3');
                }}
                onRequireDonorReg={() => {
                  showToast('Register as a donor first so we can verify your 90-day eligibility.');
                  setScreen('S5');
                }}
                onBack={() => setScreen('S16')}
                onDismissAlert={handleDismissAlert}
                onAcceptedAlert={handleAcceptedAlert}
                onCancelAcceptance={handleCancelAcceptance}
                onShowToast={showToast}
              />
            )}

            {screen === 'S18' && (
              <S18Settings
                t={t}
                langMode={langMode}
                onSetLangMode={handleSetLangMode}
                onToggleLang={handleToggleLang}
                smsFallback={smsFallback}
                onToggleSmsFallback={() => {
                  const next = !smsFallback;
                  setSmsFallback(next);
                  localStorage.setItem('bb_sms', String(next));
                }}
                onBack={() => setScreen('S6')}
                onLogOut={handleLogOut}
              />
            )}
          </>
        )}

        {/* New User Role Choice Dialog (Only appears once for a brand-new phone number) */}
        {showNewUserRolePrompt && (
          <ConfirmDialog
            icon="heart"
            title="Welcome to BloodBridge"
            message="How would you like to use BloodBridge today? You can also become a donor anytime from Home."
            primaryLabel="Continue to Request / Check Stock"
            secondaryLabel="Register as a Blood Donor"
            onPrimary={() => setShowNewUserRolePrompt(false)}
            onSecondary={() => {
              setShowNewUserRolePrompt(false);
              setScreen('S5');
            }}
          />
        )}

        {appStateOverlay === 'session' && (
          <SessionExpiredDialog
            onLogInAgain={() => {
              localStorage.removeItem('bb_phone');
              setLoggedInPhone('');
              setAppStateOverlay(null);
              setLoginBanner('Your session ended. Please log in again.');
              setScreen('S3');
            }}
            onNotNow={() => setAppStateOverlay(null)}
          />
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