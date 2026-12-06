import React from 'react';

const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function Icon({ name, size = 22, filled = false, className = '' }) {
  const props = { ...base, width: size, height: size, className };

  switch (name) {
    case 'home':
      return (
        <svg {...props} fill={filled ? 'currentColor' : 'none'}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
          {!filled && <path d="M9.5 20v-6h5v6" />}
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" fill={filled ? 'currentColor' : 'none'} />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      );
    case 'bell':
      return (
        <svg {...props} fill={filled ? 'currentColor' : 'none'}>
          <path d="M18 8a6 6 0 00-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
          <path d="M10 20a2 2 0 004 0" />
        </svg>
      );
    case 'bellx':
      return (
        <svg {...props}>
          <path d="M18 8a6 6 0 00-9.3-5" />
          <path d="M6 8c0 7-3 8-3 8h13" />
          <path d="M10 20a2 2 0 004 0" />
          <path d="M3 3l18 18" />
        </svg>
      );
    case 'user':
      return (
        <svg {...props} fill={filled ? 'currentColor' : 'none'}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
        </svg>
      );
    case 'back':
      return (
        <svg {...props} className={`${className} rtl-flip`}>
          <path d="M19 12H5" />
          <path d="M12 19l-7-7 7-7" />
        </svg>
      );
    case 'right':
      return (
        <svg {...props} className={`${className} rtl-flip`}>
          <path d="M9 6l6 6-6 6" />
        </svg>
      );
    case 'drop':
      return (
        <svg {...props} fill={filled ? 'currentColor' : 'none'}>
          <path d="M12 3s6 6.8 6 11a6 6 0 01-12 0c0-4.2 6-11 6-11z" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...props}>
          <path d="M22 16.9v3a2 2 0 01-2.2 2A19.8 19.8 0 013.1 5.2 2 2 0 015.1 3h3a2 2 0 012 1.7c.1 1 .4 2 .7 2.8a2 2 0 01-.5 2.1L9 11a16 16 0 006 6l1.4-1.3a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
        </svg>
      );
    case 'wifioff':
      return (
        <svg {...props}>
          <path d="M2 2l20 20" />
          <path d="M8.5 16.5a5 5 0 017 0" />
          <path d="M5 12.9a10 10 0 015.2-2.7" />
          <path d="M10.7 5.1A15 15 0 0122 8.8" />
          <circle cx="12" cy="20" r="1" fill="currentColor" />
        </svg>
      );
    case 'warn':
      return (
        <svg {...props}>
          <path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
          <path d="M12 9v4" />
          <circle cx="12" cy="17" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case 'checkc':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.5l2.5 2.5 4.5-5" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'pin':
      return (
        <svg {...props}>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'hospital':
      return (
        <svg {...props}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M12 8v6M9 11h6" />
        </svg>
      );
    case 'info':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <circle cx="12" cy="8" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <path d="M20 12a8 8 0 11-2.3-5.7L20 8.5" />
          <path d="M20 4v4.5h-4.5" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...props} fill={filled ? 'currentColor' : 'none'}>
          <path d="M12 20s-7.5-4.8-9.2-9A5.2 5.2 0 0112 6.8 5.2 5.2 0 0121.2 11C19.5 15.2 12 20 12 20z" />
        </svg>
      );
    case 'cal':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case 'help':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 014.8.8c0 1.7-2.3 2.2-2.3 3.7" />
          <circle cx="12" cy="17.2" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'list':
      return (
        <svg {...props}>
          <path d="M8 6h12M8 12h12M8 18h12" />
          <circle cx="4" cy="6" r="1" fill="currentColor" />
          <circle cx="4" cy="12" r="1" fill="currentColor" />
          <circle cx="4" cy="18" r="1" fill="currentColor" />
        </svg>
      );
    case 'sliders':
      return (
        <svg {...props}>
          <path d="M4 7h16M4 17h16" />
          <circle cx="9" cy="7" r="2" fill="#fff" />
          <circle cx="15" cy="17" r="2" fill="#fff" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
          <path d="M16 17l5-5-5-5M21 12H9" />
        </svg>
      );
    case 'sms':
      return (
        <svg {...props}>
          <path d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H8l-4 4V6a1 1 0 011-1z" />
        </svg>
      );
    case 'target':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      );
    case 'searchx':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5M9 9l4 4M13 9l-4 4" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 018 0v4" />
        </svg>
      );
    case 'cloudx':
      return (
        <svg {...props}>
          <path d="M6.5 19h11a4.5 4.5 0 00.9-8.9A6 6 0 006.6 8.3 4 4 0 006.5 19z" />
          <path d="M12 11v3" />
          <circle cx="12" cy="16.5" r="0.8" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}