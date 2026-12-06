import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '../components/Icons';
import { AppBar } from '../components/Layout';

function generateRandomOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default function S3Login({
  t,
  langMode,
  onToggleLang,
  onLoginSuccess,
  initialBanner,
}) {
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [sending, setSending] = useState(false);

  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showSmsPopup, setShowSmsPopup] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const [triesLeft, setTriesLeft] = useState(3);
  const [otpError, setOtpError] = useState('');
  const [isExpired, setIsExpired] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  const otpRefs = useRef([]);

  useEffect(() => {
    if (step !== 'otp' || resendTimer <= 0) return;
    const id = setInterval(() => {
      setResendTimer((sec) => (sec > 0 ? sec - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [step, resendTimer]);

  const cleanPhone = (val) => val.replace(/\D/g, '').slice(0, 11);
  const isPhoneValid = /^03\d{9}$/.test(cleanPhone(phone));

  const formatPhone = (digits) => {
    if (digits.length <= 4) return digits;
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  };

  const handlePhoneBlur = () => {
    if (phone && !isPhoneValid) {
      setPhoneError('Enter an 11 digit mobile number, for example 03001234567.');
    }
  };

  const dispatchDynamicOtp = () => {
    const freshCode = generateRandomOtp();
    setGeneratedOtp(freshCode);
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setTriesLeft(3);
    setIsExpired(false);
    setResendTimer(30);
    setShowSmsPopup(true);
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!isPhoneValid) {
      setPhoneError('Enter an 11 digit mobile number, for example 03001234567.');
      return;
    }
    setPhoneError('');
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setStep('otp');
      dispatchDynamicOtp();
    }, 800);
  };

  const handleAutoFill = () => {
    if (!generatedOtp || isExpired) return;
    setOtp(generatedOtp.split(''));
    setOtpError('');
    setShowSmsPopup(false);
  };

  const handleOtpChange = (index, value) => {
    const digits = value.replace(/\D/g, '');
    setOtpError('');
    if (digits.length > 1) {
      const next = ['', '', '', '', '', ''];
      digits.slice(0, 6).split('').forEach((d, i) => {
        next[i] = d;
      });
      setOtp(next);
      otpRefs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }

    const next = [...otp];
    next[index] = digits;
    setOtp(next);
    if (digits && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6 || isExpired) return;

    setVerifying(true);
    setOtpError('');
    setTimeout(() => {
      setVerifying(false);
      if (code === generatedOtp) {
        onLoginSuccess(cleanPhone(phone));
      } else {
        const remaining = Math.max(0, triesLeft - 1);
        setTriesLeft(remaining);
        if (remaining === 0) {
          setIsExpired(true);
          setShowSmsPopup(false);
          setOtp(['', '', '', '', '', '']);
        } else {
          setOtpError(`That code is not correct. ${remaining} ${remaining === 1 ? 'try' : 'tries'} left.`);
        }
      }
    }, 900);
  };

  return (
    <>
      <AppBar isHome title={t.brand} langMode={langMode} onToggleLang={onToggleLang} t={t} />

      <main className="screen-body" style={{ justifyContent: 'space-between' }}>
        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {initialBanner && (
                <div className="banner banner-info" role="status">
                  <Icon name="info" size={20} />
                  <span>{initialBanner}</span>
                </div>
              )}

              <div>
                <h2 className="screen-title">Log in or sign up</h2>
                <p className="body-text" style={{ color: 'var(--text-secondary)', marginTop: '6px' }}>
                  We will send a six digit code to your phone by SMS. You do not need a password.
                </p>
              </div>

              <div className="field-group">
                <label htmlFor="s3-phone" className="field-label">Mobile Number *</label>
                <input
                  id="s3-phone"
                  type="tel"
                  inputMode="numeric"
                  className={`input-control ${phoneError ? 'is-error' : ''}`}
                  placeholder="03XX-XXXXXXX"
                  value={phone}
                  onChange={(e) => {
                    setPhone(cleanPhone(e.target.value));
                    setPhoneError('');
                  }}
                  onBlur={handlePhoneBlur}
                />
                {phoneError ? (
                  <div className="inline-error" role="alert">
                    <Icon name="warn" size={18} />
                    <span>{phoneError}</span>
                  </div>
                ) : (
                  <span className="caption-text" style={{ marginTop: '6px' }}>
                    Enter any 11 digit mobile number starting with 03.
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                <Icon name="lock" size={17} />
                <span>Your number stays hidden from other users.</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={!isPhoneValid || sending}>
              {sending ? (
                <>
                  <span className="spinner" />
                  <span>Sending code...</span>
                </>
              ) : (
                <span>Send OTP</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Simulated Incoming SMS Banner with Dynamic Random Code */}
              {showSmsPopup && !isExpired && (
                <div
                  className="card"
                  role="status"
                  style={{
                    background: '#1B1B1F',
                    color: '#FFFFFF',
                    borderColor: '#1B1B1F',
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', opacity: 0.85 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Icon name="sms" size={15} />
                      <strong>Messages · BloodBridge</strong>
                    </span>
                    <span>now</span>
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: 1.4 }}>
                    To {formatPhone(cleanPhone(phone))}: Your BloodBridge OTP is{' '}
                    <strong style={{ letterSpacing: '1.5px', fontSize: '16px', color: '#FFB4AB' }}>
                      {generatedOtp}
                    </strong>
                    . Valid for 5 minutes.
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={handleAutoFill}
                      style={{
                        background: 'var(--secondary)',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '99px',
                        padding: '6px 14px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Auto-fill {generatedOtp}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <h2 className="screen-title">Enter your code</h2>
                <p className="body-text" style={{ color: 'var(--text-secondary)', marginTop: '6px' }}>
                  We sent a six digit code to {formatPhone(cleanPhone(phone))}.
                </p>
              </div>

              <div className="field-group">
                <label className="field-label">Code from SMS *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', direction: 'ltr' }}>
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (otpRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      aria-label={`Digit ${idx + 1}`}
                      disabled={verifying || isExpired}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`input-control ${otpError ? 'is-error' : ''}`}
                      style={{
                        minHeight: '54px',
                        padding: '0',
                        textAlign: 'center',
                        fontSize: '20px',
                        fontWeight: 700,
                      }}
                    />
                  ))}
                </div>

                {otpError && (
                  <div className="inline-error" role="alert">
                    <Icon name="warn" size={18} />
                    <span>{otpError}</span>
                  </div>
                )}
              </div>

              {isExpired ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                  <div className="banner banner-warning" role="alert" style={{ width: '100%' }}>
                    <Icon name="warn" size={20} />
                    <span>The code has expired. Tap Send a New Code.</span>
                  </div>
                  <button type="button" className="btn-text" onClick={dispatchDynamicOtp}>
                    Send a New Code
                  </button>
                </div>
              ) : verifying ? (
                <p className="caption-text">Verifying...</p>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  {resendTimer > 0 ? (
                    <span className="caption-text">Resend in {resendTimer} seconds</span>
                  ) : (
                    <button type="button" className="btn-text" style={{ paddingInline: 0 }} onClick={dispatchDynamicOtp}>
                      Send a New Code
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn-text"
                    style={{ fontSize: '13px', minHeight: '36px', padding: '4px 8px' }}
                    onClick={() => {
                      setIsExpired(true);
                      setShowSmsPopup(false);
                    }}
                  >
                    Simulate expired code
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={otp.join('').length < 6 || verifying || isExpired}
              >
                {verifying ? (
                  <>
                    <span className="spinner" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify and Continue</span>
                )}
              </button>

              <button type="button" className="btn-text" onClick={() => setStep('phone')}>
                Change mobile number
              </button>
            </div>
          </form>
        )}
      </main>
    </>
  );
}