import { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [strength, setStrength] = useState(0);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value };
    setForm(updated);
    if (e.target.name === 'password') calcStrength(e.target.value);
  };

  const calcStrength = (v) => {
    let s = 0;
    if (v.length >= 8) s++;
    if (/[A-Z]/.test(v)) s++;
    if (/[0-9]/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    setStrength(s);
  };

  const strengthColor = ['#E2E8F0','#F97316','#EAB308','#3B82F6','#10B981'][strength];
  const strengthLabel = ['','Weak','Fair','Good','Strong'][strength];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', form);
      setSuccess('Registration successful! Redirecting to login…');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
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
            <p className="text-xs leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Get started in minutes
            </p>
            <div className="flex flex-col gap-4">
              {[
                { icon: '👤', title: 'Create your account', desc: 'Fill in your details to get started' },
                { icon: '✉️', title: 'Verify your email', desc: 'Check your inbox for a confirmation' },
                { icon: '📊', title: 'Access your dashboard', desc: 'Manage your team right away' },
              ].map(({ title, desc }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs"
                    style={{ background: 'rgba(255,255,255,0.12)' }}>{i + 1}</div>
                  <div>
                    <p className="text-xs font-medium mb-0.5" style={{ color: 'rgba(255,255,255,0.85)' }}>{title}</p>
                    <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>{desc}</p>
                  </div>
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
              New account
            </p>
            <h1 className="text-xl font-medium mb-1.5" style={{ color: '#0F172A' }}>Create account</h1>
            <p className="text-sm mb-7 leading-relaxed" style={{ color: '#64748B' }}>
              Join your team on HRMS — it only takes a moment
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
            {success && (
              <div className="flex items-center gap-2 text-sm rounded-lg px-3 py-2.5 mb-5"
                style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', color: '#15803D' }}>
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: 'Full name', name: 'fullName', type: 'text', placeholder: 'Jane Smith' },
                { label: 'Work email', name: 'email', type: 'email', placeholder: 'you@company.com' },
              ].map(({ label, name, type, placeholder }) => (
                <div key={name}>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#475569' }}>{label}</label>
                  <input type={type} name={name} placeholder={placeholder}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 text-sm rounded-xl transition-all"
                    style={{ border: '1.5px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A', outline: 'none' }}
                    onFocus={e => { e.target.style.borderColor='#3B82F6'; e.target.style.boxShadow='0 0 0 3px rgba(59,130,246,.1)'; e.target.style.background='#fff'; }}
                    onBlur={e => { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
                    required />
                </div>
              ))}

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#475569' }}>Password</label>
                <input type="password" name="password" placeholder="Min. 8 characters"
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 text-sm rounded-xl transition-all"
                  style={{ border: '1.5px solid #E2E8F0', background: '#F8FAFC', color: '#0F172A', outline: 'none' }}
                  onFocus={e => { e.target.style.borderColor='#3B82F6'; e.target.style.boxShadow='0 0 0 3px rgba(59,130,246,.1)'; e.target.style.background='#fff'; }}
                  onBlur={e => { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
                  required />
                {form.password && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className="h-1 flex-1 rounded-full transition-all"
                          style={{ background: i <= strength ? strengthColor : '#E2E8F0' }} />
                      ))}
                    </div>
                    {strengthLabel && (
                      <p className="text-xs mt-1.5" style={{ color: strengthColor }}>{strengthLabel}</p>
                    )}
                  </div>
                )}
              </div>

              <button type="submit"
                className="w-full py-2.5 text-sm font-medium rounded-xl text-white flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                style={{ background: '#10B981', marginTop: '0.5rem' }}
                onMouseEnter={e => e.currentTarget.style.background='#059669'}
                onMouseLeave={e => e.currentTarget.style.background='#10B981'}>
                Create account
              </button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <hr className="flex-1" style={{ borderColor: '#F1F5F9' }} />
              <span className="text-xs" style={{ color: '#CBD5E1' }}>or</span>
              <hr className="flex-1" style={{ borderColor: '#F1F5F9' }} />
            </div>

            <p className="text-center text-sm" style={{ color: '#94A3B8' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-medium" style={{ color: '#1E3A8A' }}>Sign in</Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;