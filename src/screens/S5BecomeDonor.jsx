import React, { useState } from 'react';
import { Icon } from '../components/Icons';
import { AppBar } from '../components/Layout';
import { BLOOD_GROUPS, CITY_ZONES } from '../data/mockData';

export default function S5BecomeDonor({
  t,
  langMode,
  onToggleLang,
  existingDonor,
  onBack,
  onSaveDonor,
  onGoProfile,
  onGoHome,
}) {
  const [fullName, setFullName] = useState(existingDonor?.name || '');
  const [bloodGroup, setBloodGroup] = useState(existingDonor?.bloodGroup || '');
  const [cityZone, setCityZone] = useState(existingDonor?.cityZone || '');
  const [lastDate, setLastDate] = useState(existingDonor?.lastDonationDate || '');
  const [neverDonated, setNeverDonated] = useState(existingDonor?.neverDonated || false);
  const [hidePhone, setHidePhone] = useState(true);

  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState('form');

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!bloodGroup) nextErrors.bloodGroup = 'Choose your blood group.';
    if (!cityZone) nextErrors.cityZone = 'Choose your city zone.';

    if (!neverDonated) {
      if (!lastDate) {
        nextErrors.lastDate =
          'Enter the date of your last donation as DD/MM/YYYY, or tick I have never donated.';
      } else {
        const chosen = new Date(lastDate);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (chosen > today) {
          nextErrors.lastDate = 'That date is in the future. Check the date and try again.';
        }
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPhase('saving');
    setTimeout(() => {
      onSaveDonor({
        name: fullName.trim() || 'BloodBridge Donor',
        bloodGroup,
        cityZone,
        lastDonationDate: neverDonated ? '' : lastDate,
        neverDonated,
        hidePhone,
      });
      setPhase('success');
    }, 900);
  };

  if (phase === 'success') {
    return (
      <>
        <AppBar title={t.becomeDonor} onBack={onGoHome} langMode={langMode} onToggleLang={onToggleLang} t={t} />
        <main className="screen-body" style={{ justifyContent: 'space-between' }}>
          <div style={{ textAlign: 'center', marginTop: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                background: 'var(--success-bg)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="checkc" size={40} />
            </div>
            <h2 className="screen-title">Thank you. You are now a donor.</h2>
            <p className="body-text" style={{ color: 'var(--text-secondary)', maxWidth: '290px' }}>
              We will alert you only when your blood group is needed near you.
            </p>
            <div className="banner banner-info" style={{ textAlign: 'start', width: '100%', marginTop: '8px' }}>
              <Icon name="info" size={20} />
              <span>Your phone number stays hidden until a one to one match.</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button type="button" className="btn btn-primary" onClick={onGoProfile}>
              {t.viewEligibility}
            </button>
            <button type="button" className="btn-text" onClick={onGoHome}>
              Back to Home
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppBar title={t.becomeDonor} onBack={onBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body">
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
          <div className="field-group">
            <label htmlFor="s5-name" className="field-label">Full Name (optional)</label>
            <input
              id="s5-name"
              type="text"
              className="input-control"
              placeholder="Enter your full name"
              disabled={phase === 'saving'}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="s5-group" className="field-label">Blood Group *</label>
            <select
              id="s5-group"
              className={`select-control ${errors.bloodGroup ? 'is-error' : ''}`}
              disabled={phase === 'saving'}
              value={bloodGroup}
              onChange={(e) => {
                setBloodGroup(e.target.value);
                setErrors((p) => ({ ...p, bloodGroup: '' }));
              }}
            >
              <option value="">Select Blood Group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
            {errors.bloodGroup && (
              <div className="inline-error" role="alert">
                <Icon name="warn" size={18} />
                <span>{errors.bloodGroup}</span>
              </div>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="s5-zone" className="field-label">City Zone *</label>
            <select
              id="s5-zone"
              className={`select-control ${errors.cityZone ? 'is-error' : ''}`}
              disabled={phase === 'saving'}
              value={cityZone}
              onChange={(e) => {
                setCityZone(e.target.value);
                setErrors((p) => ({ ...p, cityZone: '' }));
              }}
            >
              <option value="">Select City Zone</option>
              {CITY_ZONES.filter((z) => !z.includes('All')).map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            {errors.cityZone && (
              <div className="inline-error" role="alert">
                <Icon name="warn" size={18} />
                <span>{errors.cityZone}</span>
              </div>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="s5-date" className="field-label">Last Donation Date</label>
            <input
              id="s5-date"
              type="date"
              className={`input-control ${errors.lastDate ? 'is-error' : ''}`}
              disabled={neverDonated || phase === 'saving'}
              value={neverDonated ? '' : lastDate}
              onChange={(e) => {
                setLastDate(e.target.value);
                setErrors((p) => ({ ...p, lastDate: '' }));
              }}
            />
            {errors.lastDate && (
              <div className="inline-error" role="alert">
                <Icon name="warn" size={18} />
                <span>{errors.lastDate}</span>
              </div>
            )}
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '48px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={neverDonated}
              disabled={phase === 'saving'}
              onChange={(e) => {
                setNeverDonated(e.target.checked);
                setErrors((p) => ({ ...p, lastDate: '' }));
              }}
              style={{ width: 22, height: 22, accentColor: 'var(--secondary)' }}
            />
            <span className="body-text">I have never donated</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minHeight: '48px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={hidePhone}
              disabled={phase === 'saving'}
              onChange={(e) => setHidePhone(e.target.checked)}
              style={{ width: 22, height: 22, marginTop: '3px', accentColor: 'var(--secondary)', flexShrink: 0 }}
            />
            <span className="body-text" style={{ fontSize: '15px' }}>
              Hide my phone number from public lists (shown only after a one to one match)
            </span>
          </label>

          <div style={{ marginTop: 'auto', paddingTop: '12px' }}>
            <button type="submit" className="btn btn-primary" disabled={phase === 'saving'}>
              {phase === 'saving' ? (
                <>
                  <span className="spinner" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{t.becomeDonor}</span>
              )}
            </button>
          </div>
        </form>
      </main>
    </>
  );
}