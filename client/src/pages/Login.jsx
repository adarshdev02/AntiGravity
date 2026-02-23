import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Login() {
    const [step, setStep] = useState('email'); // 'email' | 'otp'
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const otpRefs = useRef([]);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!email.trim()) return;

        setLoading(true);
        setError('');

        try {
            const res = await api.post('/auth/send-otp', { email });
            setMessage(res.data.message);
            setStep('otp');
            setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all digits filled
        if (newOtp.every((d) => d !== '')) {
            verifyOtp(newOtp.join(''));
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pasted.length === 6) {
            const newOtp = pasted.split('');
            setOtp(newOtp);
            otpRefs.current[5]?.focus();
            verifyOtp(pasted);
        }
    };

    const verifyOtp = async (otpString) => {
        setLoading(true);
        setError('');

        try {
            const res = await api.post('/auth/verify-otp', { email, otp: otpString });
            login(res.data.token, res.data.user);

            if (res.data.user.profileCompleted) {
                navigate('/dashboard');
            } else {
                navigate('/profile');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP');
            setOtp(['', '', '', '', '', '']);
            otpRefs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                {step === 'email' ? (
                    <>
                        <span className="email-icon">📧</span>
                        <h1>Welcome</h1>
                        <h2>Sign in to the Recruitment Portal</h2>

                        {error && <div className="alert alert-error">⚠️ {error}</div>}

                        <form onSubmit={handleSendOtp}>
                            <div className="form-group" style={{ textAlign: 'left' }}>
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoFocus
                                    id="email-input"
                                />
                            </div>
                            <button
                                type="submit"
                                className="btn btn-primary btn-full btn-lg"
                                disabled={loading || !email.trim()}
                                id="send-otp-btn"
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner"></span> Sending OTP...
                                    </>
                                ) : (
                                    'Send OTP →'
                                )}
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <span className="email-icon">🔐</span>
                        <h1>Enter OTP</h1>
                        <h2>
                            We sent a 6-digit code to<br />
                            <strong style={{ color: 'var(--accent-secondary)' }}>{email}</strong>
                        </h2>

                        {error && <div className="alert alert-error">⚠️ {error}</div>}
                        {message && <div className="alert alert-success">✅ {message}</div>}

                        <div className="otp-inputs" onPaste={handleOtpPaste}>
                            {otp.map((digit, i) => (
                                <input
                                    key={i}
                                    ref={(el) => (otpRefs.current[i] = el)}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(i, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                                    id={`otp-input-${i}`}
                                />
                            ))}
                        </div>

                        {loading && (
                            <div className="flex items-center justify-center gap-2 mt-2">
                                <span className="spinner"></span>
                                <span className="text-sm text-muted">Verifying...</span>
                            </div>
                        )}

                        <button
                            className="btn btn-secondary btn-full mt-4"
                            onClick={() => {
                                setStep('email');
                                setOtp(['', '', '', '', '', '']);
                                setError('');
                                setMessage('');
                            }}
                            id="back-to-email-btn"
                        >
                            ← Change Email
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
