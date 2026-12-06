import React, { useState } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, ConfirmDialog } from '../components/Layout';
import { ROMAN_HINTS } from '../data/translations';

export default function S18Settings({
  t,
  langMode,
  onSetLangMode,
  onToggleLang,
  smsFallback,
  onToggleSmsFallback,
  onBack,
  onLogOut,
}) {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const langOptions = [
    { id: 'en', label: t.langEn },
    { id: 'ur', label: t.langUr },
    { id: 'roman', label: t.langRoman },
  ];

  return (
    <>
      <AppBar title={t.settings} onBack={onBack} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* App Language Radio Group */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <h2 className="subheading" style={{ fontSize: '19px' }}>{t.appLanguage}</h2>
              {langMode === 'roman' && <span className="helper-roman">{ROMAN_HINTS.settings}</span>}
            </div>

            {langOptions.map((opt) => {
              const isSelected = langMode === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`choice-row ${isSelected ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="app-language"
                    checked={isSelected}
                    onChange={() => onSetLangMode(opt.id)}
                    style={{ width: 20, height: 20, accentColor: 'var(--secondary)' }}
                  />
                  <span style={{ fontWeight: isSelected ? 700 : 500, fontSize: '16px' }}>
                    {opt.label}
                  </span>
                </label>
              );
            })}
          </section>

          {/* Alert Settings */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 className="subheading" style={{ fontSize: '19px' }}>{t.alertSettings}</h2>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid var(--divider)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '15.5px' }}>{t.smsFallbackLabel}</div>
                <div className="caption-text" style={{ marginTop: '2px' }}>{t.smsFallbackSub}</div>
                <div className="caption-text" style={{ fontWeight: 600, marginTop: '2px' }}>
                  {smsFallback ? 'ON' : 'OFF'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={smsFallback}
                aria-label="Receive SMS fallback alerts"
                className={`switch ${smsFallback ? 'on' : ''}`}
                onClick={onToggleSmsFallback}
              >
                <span className="switch-thumb">
                  {smsFallback && <Icon name="check" size={14} />}
                </span>
              </button>
            </div>
          </section>

          {/* Account Heading */}
          <section>
            <h2 className="subheading" style={{ fontSize: '19px' }}>{t.account}</h2>
          </section>
        </div>

        {/* Log Out Button */}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowLogoutDialog(true)}
        >
          <Icon name="logout" size={20} />
          <span>{t.logOut}</span>
        </button>
      </main>

      {showLogoutDialog && (
        <ConfirmDialog
          title="Log out of BloodBridge?"
          message="You will need a new code to log in again."
          primaryLabel="Stay Logged In"
          secondaryLabel="Log Out"
          onPrimary={() => setShowLogoutDialog(false)}
          onSecondary={() => {
            setShowLogoutDialog(false);
            onLogOut();
          }}
        />
      )}
    </>
  );
}