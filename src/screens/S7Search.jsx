import React, { useState } from 'react';
import { Icon } from '../components/Icons';
import { AppBar, BottomNav } from '../components/Layout';
import { BLOOD_GROUPS, CITY_ZONES, HOSPITALS } from '../data/mockData';
import { ROMAN_HINTS } from '../data/translations';

export default function S7Search({
  t,
  langMode,
  onToggleLang,
  unreadAlerts,
  filters,
  onUpdateFilters,
  onRunSearch,
  onNavigate,
}) {
  const [errors, setErrors] = useState({ bloodGroup: '', location: '' });
  const showRoman = langMode === 'roman';

  const isStock = filters.mode === 'stock';
  const locationOptions = isStock
    ? ['Faisalabad (All Hospitals)', ...HOSPITALS]
    : CITY_ZONES;

  const handleModeSwitch = (nextMode) => {
    onUpdateFilters({
      ...filters,
      mode: nextMode,
      location: '',
    });
    setErrors({ bloodGroup: '', location: '' });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const nextErrors = {
      bloodGroup: filters.bloodGroup ? '' : 'Choose a blood group.',
      location: filters.location ? '' : 'Choose a city zone or hospital.',
    };
    setErrors(nextErrors);
    if (nextErrors.bloodGroup || nextErrors.location) return;
    onRunSearch(filters);
  };

  return (
    <>
      <AppBar title={t.findDonors} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body with-nav">
        {showRoman && <span className="helper-roman">{ROMAN_HINTS.findDonors}</span>}

        {/* Mode Segmented Toggle */}
        <div className="segmented" role="tablist" aria-label="Search mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isStock}
            className={`segmented-btn ${!isStock ? 'active' : ''}`}
            onClick={() => handleModeSwitch('donors')}
          >
            {!isStock && <Icon name="check" size={16} />}
            <span>{t.eligibleDonors}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isStock}
            className={`segmented-btn ${isStock ? 'active' : ''}`}
            onClick={() => handleModeSwitch('stock')}
          >
            {isStock && <Icon name="check" size={16} />}
            <span>{t.bloodBankStock}</span>
          </button>
        </div>

        <form onSubmit={handleSearch} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Blood Group Dropdown */}
          <div className="field-group">
            <label htmlFor="s7-blood-group" className="field-label">
              Blood Group *
            </label>
            <select
              id="s7-blood-group"
              className={`select-control ${errors.bloodGroup ? 'is-error' : ''}`}
              value={filters.bloodGroup}
              onChange={(e) => {
                onUpdateFilters({ ...filters, bloodGroup: e.target.value });
                setErrors((prev) => ({ ...prev, bloodGroup: '' }));
              }}
            >
              <option value="">Select Blood Group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
            {errors.bloodGroup && (
              <div className="inline-error" role="alert">
                <Icon name="warn" size={18} />
                <span>{errors.bloodGroup}</span>
              </div>
            )}
          </div>

          {/* City Zone / Hospital Dropdown */}
          <div className="field-group">
            <label htmlFor="s7-location" className="field-label">
              City Zone / Hospital *
            </label>
            <select
              id="s7-location"
              className={`select-control ${errors.location ? 'is-error' : ''}`}
              value={filters.location}
              onChange={(e) => {
                onUpdateFilters({ ...filters, location: e.target.value });
                setErrors((prev) => ({ ...prev, location: '' }));
              }}
            >
              <option value="">Select City Zone / Hospital</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            {errors.location && (
              <div className="inline-error" role="alert">
                <Icon name="warn" size={18} />
                <span>{errors.location}</span>
              </div>
            )}
          </div>

          {/* Dynamic Primary Action Button */}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '4px' }}>
            <Icon name="search" size={20} />
            <span>{isStock ? t.searchStock : t.findDonors}</span>
          </button>

          {/* Dynamic Helper Text */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: '14px' }}>
            <span style={{ color: 'var(--secondary)', marginTop: '2px', flexShrink: 0 }}>
              <Icon name="info" size={18} />
            </span>
            <span>
              {isStock
                ? 'Stock counts are updated by hospital blood bank staff.'
                : 'Only eligible donors (90 day cooldown cleared) are shown.'}
            </span>
          </div>
        </form>
      </main>

      <BottomNav activeTab="S7" onSelectTab={onNavigate} unreadAlerts={unreadAlerts} t={t} />
    </>
  );
}