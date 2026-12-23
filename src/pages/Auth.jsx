import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { ShieldCheck } from 'lucide-react';

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    full_name: '',
    phone: '+254 7',
    national_id: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field as the user types
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
  };

  const validateForm = () => {
    const errors = {};

    // Email validation (both signup and login)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    // Password validation (both signup and login)
    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    // Sign-up only validations
    if (mode === 'signup') {
      const cleanName = form.full_name.trim();
      if (!cleanName || cleanName.length < 3) {
        errors.full_name = 'Enter your full name (at least 3 characters).';
      } else if (!/^[a-zA-Z\s'-]+$/.test(cleanName)) {
        errors.full_name = 'Name should only contain letters and spaces.';
      }

      // Kenyan phone number validation (+2547..., +2541..., 07..., 01..., 2547...)
      const cleanPhone = form.phone.replace(/\s+/g, '');
      const kePhoneRegex = /^(?:\+254|254|0)(7|1)\d{8}$/;
      if (!cleanPhone) {
        errors.phone = 'M-Pesa phone number is required.';
      } else if (!kePhoneRegex.test(cleanPhone)) {
        errors.phone = 'Use a valid Kenyan number (e.g. +254 712 345 678).';
      }

      // National ID validation (optional, 6–10 digits if provided)
      const cleanId = form.national_id.trim();
      if (cleanId && !/^\d{6,10}$/.test(cleanId)) {
        errors.national_id = 'National ID must be 6 to 10 digits.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGoogleAuth = async () => {
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/sell`,
      },
    });
    if (error) setError(error.message);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (mode === 'signup') {
        // Normalize phone to +254XXXXXXXXX before saving
        const rawPhone = form.phone.replace(/\s+/g, '');
        const normalizedPhone = rawPhone.startsWith('0')
          ? `+254${rawPhone.slice(1)}`
          : rawPhone.startsWith('254')
          ? `+${rawPhone}`
          : rawPhone;

        const { error: signUpError } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            data: {
              full_name: form.full_name.trim(),
              phone: normalizedPhone,
              national_id: form.national_id.trim(),
            },
          },
        });
        if (signUpError) throw signUpError;
        setMessage('Account created! You can now list your car.');
        navigate('/sell');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });
        if (signInError) throw signInError;
        navigate('/sell');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (name) =>
    `w-full bg-zinc-50 dark:bg-surface border rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors ${
      fieldErrors[name]
        ? 'border-red-500 focus:border-red-500'
        : 'border-zinc-200 dark:border-white/10 focus:border-gold'
    }`;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-obsidian flex items-center justify-center px-4 py-12 transition-colors">
      <div className="w-full max-w-md bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl">
        <div className="flex items-center gap-2 text-amber-600 dark:text-gold text-xs font-semibold mb-3">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Sikata, Bungoma • Verified Seller Portal</span>
        </div>

        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
          {mode === 'signup' ? 'Create Seller Account' : 'Welcome Back'}
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          {mode === 'signup'
            ? 'Sign up to upload car photos & list for KSh 500.'
            : 'Log in to manage your listings and inquiries.'}
        </p>

        {/* Toggle Tabs */}
        <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-surface p-1 rounded-xl border border-zinc-200 dark:border-white/10 mt-5 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setFieldErrors({});
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-gold text-obsidian shadow-sm'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setFieldErrors({});
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-emerald-500 text-obsidian shadow-sm'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Log In
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 text-xs">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs">
            {message}
          </div>
        )}

        {/* Theme-Matched Google Button */}
        <button
          type="button"
          onClick={handleGoogleAuth}
          className="group w-full mb-4 py-3 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 dark:bg-surface dark:hover:bg-white/10 text-zinc-900 dark:text-zinc-100 font-semibold text-sm border border-zinc-200 dark:border-white/10 hover:border-gold/50 dark:hover:border-gold/50 flex items-center justify-center gap-3 transition-all duration-200 active:scale-[0.98]"
        >
          <span className="w-6 h-6 rounded-md bg-white dark:bg-obsidian/80 border border-zinc-200/80 dark:border-white/10 flex items-center justify-center shrink-0">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46c-.28 1.48-1.12 2.73-2.39 3.58v2.97h3.87c2.26-2.08 3.58-5.15 3.58-8.76z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-2.97c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.08C3.25 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.31c-.24-.72-.38-1.49-.38-2.31s.14-1.59.38-2.31V6.61H1.27C.46 8.23 0 10.06 0 12s.46 3.77 1.27 5.39l4-3.08z"/>
              <path fill="#EA4335" d="M12 4.73c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.61l4 3.08c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
          </span>
          <span className="group-hover:text-gold transition-colors">Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center my-4">
          <div className="flex-grow border-t border-zinc-200 dark:border-white/10" />
          <span className="px-3 text-[11px] uppercase tracking-wider text-zinc-500">or with email</span>
          <div className="flex-grow border-t border-zinc-200 dark:border-white/10" />
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">Full Name</label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="e.g. Brian Wekesa"
                  className={inputClass('full_name')}
                />
                {fieldErrors.full_name && (
                  <p className="text-[11px] text-red-500 mt-1">{fieldErrors.full_name}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">M-Pesa Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+254 712 345 678"
                    className={inputClass('phone')}
                  />
                  {fieldErrors.phone && (
                    <p className="text-[11px] text-red-500 mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">National ID</label>
                  <input
                    name="national_id"
                    value={form.national_id}
                    onChange={handleChange}
                    placeholder="Optional"
                    className={inputClass('national_id')}
                  />
                  {fieldErrors.national_id && (
                    <p className="text-[11px] text-red-500 mt-1">{fieldErrors.national_id}</p>
                  )}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputClass('email')}
            />
            {fieldErrors.email && (
              <p className="text-[11px] text-red-500 mt-1">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={inputClass('password')}
            />
            {fieldErrors.password && (
              <p className="text-[11px] text-red-500 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-2 py-3 rounded-xl font-bold text-sm transition-all disabled:opacity-50 ${
              mode === 'signup'
                ? 'bg-gold hover:bg-yellow-400 text-obsidian'
                : 'bg-emerald-500 hover:bg-emerald-400 text-obsidian'
            }`}
          >
            {loading
              ? 'Please wait...'
              : mode === 'signup'
              ? 'Create Private Seller Account'
              : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}