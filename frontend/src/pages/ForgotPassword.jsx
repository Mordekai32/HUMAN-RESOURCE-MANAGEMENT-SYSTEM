import { useState } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    setResetToken(null);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setSubmitted(true);
      if (res.data.token) setResetToken(res.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setSubmitted(false);
    setEmail('');
    setMessage('');
    setResetToken(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#F1F5F9' }}>
      <div className="w-full max-w-3xl flex rounded-2xl overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>

        {/* Left panel */}
        <div className="hidden md:flex flex-col justify-between p-8 w-56 flex-shrink-0" style={{ background: '#1E3A8A' }}>
          <div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
              style={{ background: 'rgba(255,255,255,0.12)' }}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15l.75 18H3.75L4.5 3z" />
              </svg>
            </div>
            <p className="text-white font-medium text-sm mb-1">HRMS Portal</p>
            <p className="text-xs leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Account recovery
            </p>
            <div className="flex flex-col gap-3">
              {[
                { title: 'Secure reset', body: 'Reset links expire after 15 minutes for your security.' },
                { title: 'Check your inbox', body: "Look in spam if you don't see the email within a minute." },
                { title: 'Need more help?', body: "Contact your HR admin if you still can't access your account." },
              ].map(({ title, body }) => (
                <div key={title} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.07)' }}>
                  <p className="text-xs font-medium mb-1" style={{ color: 'rgba(255,255,255,0.85)' }}>{title}</p>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>{body}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.3)' }}>
            © 2026 HRMS Inc.<br />All rights reserved.
          </p>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex items-center justify-center p-10" style={{ background: '#FFFFFF' }}>
          <div className="w-full max-w-xs">

            {!submitted ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#3B82F6' }}>
                  Account recovery
                </p>
                <h1 className="text-xl font-medium mb-1.5" style={{ color: '#0F172A' }}>Forgot password?</h1>
                <p className="text-sm mb-7 leading-relaxed" style={{ color: '#64748B' }}>
                  Enter your registered email and we'll send you a link to reset your password.
                </p>

                {error && (
                  <div className="flex items-center gap-2 text-sm rounded-lg px-3 py-2.5 mb-5"
                    style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626' }}>
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label className="block text-xs font-medium mb-1.5" style={{ color: '#475569' }}>Email address</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                        </svg>
                      </span>
                      <input type="email" placeholder="you@company.com" value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl transition-all"
                        style={{ border: '1.5px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A', outline: 'none' }}
                        onFocus={e => { e.target.style.borderColor='#3B82F6'; e.target.style.boxShadow='0 0 0 3px rgba(59,130,246,.1)'; e.target.style.background='#fff'; }}
                        onBlur={e => { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
                        required />
                    </div>
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full py-2.5 text-sm font-medium rounded-xl text-white flex items-center justify-center gap-2 transition-all"
                    style={{ background: loading ? '#93C5FD' : '#3B82F6', cursor: loading ? 'not-allowed' : 'pointer' }}
                    onMouseEnter={e => { if (!loading) e.currentTarget.style.background='#2563EB'; }}
                    onMouseLeave={e => { if (!loading) e.currentTarget.style.background='#3B82F6'; }}>
                    {loading ? (
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                    ) : null}
                    {loading ? 'Sending…' : 'Send reset link'}
                  </button>
                </form>

                <div className="flex items-center gap-1.5 justify-center mt-6 text-sm" style={{ color: '#64748B' }}>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                  </svg>
                  Back to <Link to="/login" className="font-medium" style={{ color: '#1E3A8A' }}>sign in</Link>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full flex items-center justify-center mb-5"
                  style={{ background: '#F0FDF4', border: '1.5px solid #BBF7D0' }}>
                  <svg className="w-6 h-6" fill="none" stroke="#16A34A" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <h2 className="text-lg font-medium mb-2" style={{ color: '#0F172A' }}>Check your email</h2>
                <p className="text-sm leading-relaxed mb-1" style={{ color: '#64748B' }}>
                  We've sent a reset link to
                </p>
                <p className="text-sm font-medium mb-6" style={{ color: '#0F172A' }}>{email}</p>

                {resetToken && (
                  <div className="w-full text-left rounded-xl p-3 mb-5"
                    style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#92400E' }}>
                      Demo token
                    </p>
                    <code className="text-xs break-all leading-relaxed" style={{ color: '#78350F' }}>{resetToken}</code>
                    <p className="text-xs mt-2" style={{ color: '#A16207' }}>
                      Use in reset URL: /reset-password/{resetToken}
                    </p>
                  </div>
                )}

                <button onClick={handleResend}
                  className="w-full py-2.5 text-sm font-medium rounded-xl flex items-center justify-center gap-2"
                  style={{ background: '#F1F5F9', color: '#1E3A8A', border: '1.5px solid #E2E8F0', cursor: 'pointer' }}>
                  Resend email
                </button>

                <div className="flex items-center gap-1.5 justify-center mt-5 text-sm" style={{ color: '#64748B' }}>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                  </svg>
                  Back to <Link to="/login" className="font-medium" style={{ color: '#1E3A8A' }}>sign in</Link>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;