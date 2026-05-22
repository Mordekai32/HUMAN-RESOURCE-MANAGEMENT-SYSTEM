import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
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
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Manage your workforce from one place
            </p>
            <div className="mt-6 flex flex-col gap-3">
              {[['2,400+', 'Active employees'], ['98%', 'Uptime this month']].map(([num, lbl]) => (
                <div key={lbl} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <p className="text-white font-medium text-lg">{num}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>{lbl}</p>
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

            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#3B82F6' }}>
              Secure access
            </p>
            <h1 className="text-xl font-medium mb-1.5" style={{ color: '#0F172A' }}>Sign in</h1>
            <p className="text-sm mb-7 leading-relaxed" style={{ color: '#64748B' }}>
              Enter your credentials to access your dashboard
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#475569' }}>Work email</label>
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

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#475569' }}>Password</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#94A3B8' }}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                    </svg>
                  </span>
                  <input type="password" placeholder="••••••••" value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl transition-all"
                    style={{ border: '1.5px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A', outline: 'none' }}
                    onFocus={e => { e.target.style.borderColor='#3B82F6'; e.target.style.boxShadow='0 0 0 3px rgba(59,130,246,.1)'; e.target.style.background='#fff'; }}
                    onBlur={e => { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
                    required />
                  <div className="text-right mt-1.5">
                    <Link to="/forgot-password" className="text-xs font-medium" style={{ color: '#3B82F6' }}>
                      Forgot password?
                    </Link>
                  </div>
                </div>
              </div>

              <button type="submit"
                className="w-full py-2.5 text-sm font-medium rounded-xl text-white flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                style={{ background: '#10B981', marginTop: '0.5rem' }}
                onMouseEnter={e => e.currentTarget.style.background='#059669'}
                onMouseLeave={e => e.currentTarget.style.background='#10B981'}>
                Continue
              </button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <hr className="flex-1" style={{ borderColor: '#F1F5F9' }} />
              <span className="text-xs" style={{ color: '#CBD5E1' }}>or</span>
              <hr className="flex-1" style={{ borderColor: '#F1F5F9' }} />
            </div>

            <p className="text-center text-sm" style={{ color: '#94A3B8' }}>
              New to HRMS?{' '}
              <Link to="/register" className="font-medium" style={{ color: '#1E3A8A' }}>Create an account</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;