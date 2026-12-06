import React, { useState, useEffect } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, ConfirmDialog } from '../components/Layout';
import { BLOOD_GROUPS, HOSPITALS } from '../data/mockData';
import { ROMAN_HINTS } from '../data/translations';

const DRAFT_KEY = 'bloodbridge_s9_draft';

export default function S9RequestForm({
  t,
  langMode,
  onToggleLang,
  isOffline,
  loggedInPhone,
  onBackHome,
  onRequestSent,
  onShowToast,
}) {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {};
    } catch {
      return {};
    }
  })();

  const [step, setStep] = useState(saved.step || 1);
  const [bloodGroup, setBloodGroup] = useState(saved.bloodGroup || '');
  const [units, setUnits] = useState(saved.units || 2);
  const [hospital, setHospital] = useState(saved.hospital || '');
  const [customHospital, setCustomHospital] = useState(saved.customHospital || '');
  const [wardNote, setWardNote] = useState(saved.wardNote || '');
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(false);
  const [viewMode, setViewMode] = useState('form'); // 'form' | 'broadcasting' | 'offline'
  const [showDiscard, setShowDiscard] = useState(false);

  const showRoman = langMode === 'roman';

  useEffect(() => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ step, bloodGroup, units, hospital, customHospital, wardNote })
    );
  }, [step, bloodGroup, units, hospital, customHospital, wardNote]);

  const resolvedHospital =
    hospital === 'OTHER' ? customHospital.trim() : hospital;

  const handleBack = () => {
    if (viewMode === 'offline') {
      setViewMode('form');
      return;
    }
    if (step > 1) {
      setError('');
      setStep(step - 1);
      return;
    }
    if (bloodGroup || hospital || customHospital || wardNote) {
      setShowDiscard(true);
    } else {
      onBackHome();
    }
  };

  const handleDiscard = () => {
    localStorage.removeItem(DRAFT_KEY);
    setShowDiscard(false);
    onBackHome();
  };

  // Real Browser Geolocation API + OpenStreetMap Reverse Geocoding
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Location is not supported by this browser. Please type the hospital name.');
      return;
    }

    setLocating(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lon = pos.coords.longitude.toFixed(4);
        let placeLabel = `Current Location (${lat}° N, ${lon}° E)`;

        if (!isOffline) {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
            );
            if (res.ok) {
              const data = await res.json();
              const addr = data.address || {};
              const area = addr.hospital || addr.road || addr.suburb || addr.neighbourhood || addr.town;
              const city = addr.city || addr.state_district || addr.county || '';
              if (area || city) {
                placeLabel = [area, city].filter(Boolean).join(', ');
              }
            }
          } catch {
            // Keep GPS coordinates fallback if reverse geocode fails
          }
        }

        setCustomHospital(placeLabel);
        setLocating(false);
        onShowToast('Current location detected.');
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setError('Location access was denied. You can still type the hospital name above.');
        } else {
          setError('Could not detect GPS location. Please type the hospital name above.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const buildRequestObject = (status) => ({
    id: String(Math.floor(1000 + Math.random() * 9000)),
    bloodGroup: bloodGroup || 'B+',
    units,
    hospital: resolvedHospital || 'Allied Hospital, Faisalabad',
    wardNote: wardNote.trim() || 'Emergency Ward',
    requesterPhone: loggedInPhone || '0300-7654321',
    status,
    acceptedDonor: null,
    createdAt: new Date().toISOString(),
  });

  const handleSubmit = () => {
    if (!hospital) {
      setError('Choose a hospital, or add one with Other.');
      return;
    }
    if (hospital === 'OTHER' && !customHospital.trim()) {
      setError('Enter the name of the hospital.');
      return;
    }
    setError('');

    if (isOffline) {
      setViewMode('offline');
      return;
    }

    setViewMode('broadcasting');
    setTimeout(() => {
      const requestObj = buildRequestObject('pending');
      localStorage.removeItem(DRAFT_KEY);
      onRequestSent(requestObj);
    }, 1500);
  };

  const handleSendSms = () => {
    const smsBody = `BloodBridge URGENT: Need ${units} unit(s) of ${bloodGroup || 'Blood'} at ${resolvedHospital || 'Hospital'}. Note: ${wardNote || 'Emergency'}`;
    onShowToast(`SMS prepared: "${smsBody.slice(0, 62)}..."`);
    const requestObj = buildRequestObject('offline');
    localStorage.removeItem(DRAFT_KEY);
    onRequestSent(requestObj);
  };

  const renderProgress = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
        <strong>Step {step} of 3</strong>
        <span className="caption-text" style={{ fontSize: '12px' }}>{t.draftSaved}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            style={{
              height: 5,
              borderRadius: 99,
              background: s <= step ? 'var(--primary)' : 'var(--divider)',
            }}
          />
        ))}
      </div>
    </div>
  );

  if (viewMode === 'broadcasting') {
    return (
      <>
        <AppBar title={t.reqUrgent} onBack={handleBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />
        <main className="screen-body" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {renderProgress()}
            <h2 className="screen-title">Sending your request</h2>
            <div className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Icon name="drop" size={18} />
                <span><strong>Blood group:</strong> {bloodGroup}</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Icon name="plus" size={18} />
                <span><strong>Units:</strong> {units}</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Icon name="hospital" size={18} />
                <span><strong>Hospital:</strong> {resolvedHospital}</span>
              </div>
              {wardNote && (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <Icon name="list" size={18} />
                  <span><strong>Ward note:</strong> {wardNote}</span>
                </div>
              )}
            </div>
          </div>

          <button type="button" className="btn btn-primary" disabled>
            <span className="spinner" />
            <span>Broadcasting emergency alert...</span>
          </button>
        </main>
      </>
    );
  }

  if (viewMode === 'offline') {
    return (
      <>
        <AppBar title={t.reqUrgent} onBack={handleBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />
        <main className="screen-body" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="banner banner-warning">
              <Icon name="wifioff" size={20} />
              <span><strong>No internet connection.</strong> Draft saved on phone.</span>
            </div>
            {renderProgress()}
            <h2 className="screen-title">Check and send</h2>
            <div className="card-surface" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div><strong>Blood group:</strong> {bloodGroup || 'B+'}</div>
              <div><strong>Units:</strong> {units}</div>
              <div><strong>Hospital:</strong> {resolvedHospital || 'Allied Hospital, Faisalabad'}</div>
              {wardNote && <div><strong>Ward note:</strong> {wardNote}</div>}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button type="button" className="btn btn-primary" onClick={handleSendSms}>
              <Icon name="sms" size={20} />
              <span>Send via SMS</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (isOffline) {
                  onShowToast('Still offline. Turn off Offline Mode in Demo Bar or Send via SMS.');
                } else {
                  setViewMode('form');
                  handleSubmit();
                }
              }}
            >
              <Icon name="refresh" size={20} />
              <span>Try Again</span>
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppBar title={t.reqUrgent} onBack={handleBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {renderProgress()}

          {step === 1 && (
            <>
              <div>
                <h2 className="screen-title">{t.step1Q}</h2>
                <p className="caption-text" style={{ marginTop: '4px' }}>
                  Tap one group. You can change it before you send.
                </p>
                {showRoman && <span className="helper-roman">{ROMAN_HINTS.step1Q}</span>}
              </div>

              <div className="tile-grid-4">
                {BLOOD_GROUPS.map((bg) => {
                  const isSel = bloodGroup === bg;
                  return (
                    <button
                      key={bg}
                      type="button"
                      className={`select-tile ${isSel ? 'selected' : ''}`}
                      onClick={() => setBloodGroup(bg)}
                      aria-pressed={isSel}
                    >
                      {isSel && (
                        <span className="tile-check">
                          <Icon name="check" size={14} />
                        </span>
                      )}
                      <span style={{ direction: 'ltr' }}>{bg}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: '14px' }}>
                <span style={{ color: 'var(--secondary)', marginTop: '2px' }}>
                  <Icon name="info" size={18} />
                </span>
                <span>Not sure? Ask the doctor or check the patient file. O− can be given to anyone in an emergency.</span>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 className="screen-title">{t.step2Q}</h2>
                <p className="caption-text" style={{ marginTop: '4px' }}>
                  You can ask for up to 4 units.
                </p>
                {showRoman && <span className="helper-roman">{ROMAN_HINTS.step2Q}</span>}
              </div>

              <div className="tile-grid-4">
                {[1, 2, 3, 4].map((u) => {
                  const isSel = units === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      className={`select-tile ${isSel ? 'selected' : ''}`}
                      onClick={() => setUnits(u)}
                      aria-pressed={isSel}
                    >
                      {isSel && (
                        <span className="tile-check">
                          <Icon name="check" size={14} />
                        </span>
                      )}
                      <span>{u}</span>
                      <span style={{ fontSize: '13px', fontWeight: 500 }}>
                        {u === 1 ? 'unit' : 'units'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: '14px' }}>
                <span style={{ color: 'var(--secondary)', marginTop: '2px' }}>
                  <Icon name="info" size={18} />
                </span>
                <span>Not sure? Ask the doctor how many units the patient needs.</span>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 className="screen-title">{t.step3Q}</h2>
                {showRoman && <span className="helper-roman">{ROMAN_HINTS.step3Q}</span>}
                <div style={{ marginTop: '8px' }}>
                  <span className="chip chip-muted">
                    <Icon name="drop" size={14} />
                    <span>{bloodGroup} · {units} {units === 1 ? 'unit' : 'units'}</span>
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {HOSPITALS.map((hosp) => {
                  const isSel = hospital === hosp;
                  return (
                    <button
                      key={hosp}
                      type="button"
                      className="choice-row"
                      style={{
                        borderColor: error && !hospital ? 'var(--error)' : isSel ? 'var(--primary)' : 'var(--border)',
                        background: isSel ? 'var(--primary-tint)' : 'var(--bg)',
                        color: isSel ? 'var(--primary)' : 'var(--text)',
                        fontWeight: isSel ? 700 : 500,
                        justifyContent: 'space-between',
                      }}
                      onClick={() => {
                        setHospital(hosp);
                        setError('');
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Icon name="hospital" size={20} />
                        <span>{hosp}</span>
                      </span>
                      {isSel && <Icon name="check" size={18} />}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className="choice-row"
                  style={{
                    borderColor: error && !hospital ? 'var(--error)' : hospital === 'OTHER' ? 'var(--primary)' : 'var(--border)',
                    background: hospital === 'OTHER' ? 'var(--primary-tint)' : 'var(--bg)',
                    color: hospital === 'OTHER' ? 'var(--primary)' : 'var(--text)',
                    fontWeight: hospital === 'OTHER' ? 700 : 500,
                    justifyContent: 'space-between',
                  }}
                  onClick={() => {
                    setHospital('OTHER');
                    setError('');
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon name="plus" size={20} />
                    <span>Other / Add Current Location</span>
                  </span>
                  {hospital === 'OTHER' && <Icon name="check" size={18} />}
                </button>
              </div>

              {error && (
                <div className="inline-error" role="alert">
                  <Icon name="warn" size={18} />
                  <span>{error}</span>
                </div>
              )}

              {hospital === 'OTHER' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div className="field-group">
                    <label htmlFor="custom-hospital" className="field-label">Hospital name</label>
                    <input
                      id="custom-hospital"
                      type="text"
                      className={`input-control ${error ? 'is-error' : ''}`}
                      placeholder="Type hospital name"
                      value={customHospital}
                      onChange={(e) => {
                        setCustomHospital(e.target.value);
                        setError('');
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={locating}
                    onClick={handleUseLocation}
                  >
                    {locating ? (
                      <>
                        <span className="spinner spinner-dark" />
                        <span>Detecting GPS location...</span>
                      </>
                    ) : (
                      <>
                        <Icon name="target" size={20} />
                        <span>Use my current location</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="field-group">
                <label htmlFor="ward-note" className="field-label">Ward / Attendant Note (optional)</label>
                <textarea
                  id="ward-note"
                  className="textarea-control"
                  placeholder="e.g. ward or bed number"
                  maxLength={140}
                  value={wardNote}
                  onChange={(e) => setWardNote(e.target.value)}
                />
                <span className="caption-text" style={{ textAlign: 'end', fontSize: '12px', marginTop: '4px' }}>
                  {wardNote.length}/140
                </span>
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '12px' }}>
          {step === 1 && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!bloodGroup}
              onClick={() => setStep(2)}
            >
              <Icon name="right" size={18} />
              <span>{t.nextUnits}</span>
            </button>
          )}

          {step === 2 && (
            <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
              <Icon name="right" size={18} />
              <span>{t.nextHospital}</span>
            </button>
          )}

          {step === 3 && (
            <>
              <button type="button" className="btn btn-primary" onClick={handleSubmit}>
                <Icon name="drop" size={20} />
                <span>{t.reqUrgent}</span>
              </button>
              <button
                type="button"
                className="btn-text"
                onClick={() => setViewMode('offline')}
              >
                {t.sendViaSms}
              </button>
            </>
          )}
        </div>
      </main>

      {showDiscard && (
        <ConfirmDialog
          title="Discard this request?"
          message="The details you entered will be deleted."
          primaryLabel="Keep Editing"
          secondaryLabel="Discard"
          onPrimary={() => setShowDiscard(false)}
          onSecondary={handleDiscard}
        />
      )}
    </>
  );
}