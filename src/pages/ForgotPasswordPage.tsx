import React, { useState, useEffect } from 'react';
import { Mail, Phone, AlertCircle, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import { requestPasswordReset } from '../lib/api';
import { useContent } from '../context/ContentContext';
import { AuthBrandPanel } from '../components/auth/AuthBrandPanel';

interface ForgotPasswordPageProps {
  prefilledEmail?: string;
  onNavigate: (tab: string, param?: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  prefilledEmail = '',
  onNavigate,
}) => {
  const { siteSettings } = useContent();

  const [email, setEmail] = useState(prefilledEmail);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledEmail) {
      setEmail(prefilledEmail);
    }
  }, [prefilledEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await requestPasswordReset(email.trim(), phone.trim() || undefined);
      setSubmittedMsg(result.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit reset request right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#FCFAF7] py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl shadow-xl border border-[#E8E2DA] overflow-hidden">
          <AuthBrandPanel
            badgeText="Account Recovery"
            heading="Forgot Your Password?"
            description="Submit your registered email address and contact number. Our support team will verify your identity and assist you in resetting your password safely."
            onNavigateHome={() => onNavigate('home')}
          />

          <div className="lg:col-span-7 p-6 sm:p-10 bg-[#FFFDF8] flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-5">
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1020] hover:underline mb-3"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Login</span>
                </button>
                <h2 className="font-serif text-3xl font-bold text-stone-900">Reset Password</h2>
                <p className="text-xs text-stone-500 mt-1">
                  Enter the email linked to your account so we can process your password reset
                  request securely.
                </p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {submittedMsg ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Request Submitted</span>
                    </div>
                    <p className="leading-relaxed">{submittedMsg}</p>
                    {siteSettings.hotlinePhone && (
                      <p className="pt-1 text-[11px] text-emerald-800/90">
                        Urgent help? Call our support desk at{' '}
                        <a
                          href={`tel:${siteSettings.hotlinePhone.replace(/[^+\d]/g, '')}`}
                          className="font-bold underline"
                        >
                          {siteSettings.hotlinePhone}
                        </a>
                        .
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="w-full bg-[#7A1020] hover:bg-[#5A0815] text-white py-3.5 rounded-xl text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Return to Login</span>
                    <ArrowRight className="w-4 h-4 text-amber-200" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="block text-xs font-bold text-stone-700 mb-1.5"
                    >
                      Registered Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="w-full pl-10 pr-4 py-3 bg-white border border-stone-300 rounded-xl text-sm text-stone-900 placeholder-stone-400 focus:outline-hidden focus:border-[#7A1020] focus:ring-2 focus:ring-[#7A1020]/10 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="forgot-phone"
                      className="block text-xs font-bold text-stone-700 mb-1.5"
                    >
                      Contact Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-10 pr-4 py-3 bg-white border border-stone-300 rounded-xl text-sm text-stone-900 placeholder-stone-400 focus:outline-hidden focus:border-[#7A1020] focus:ring-2 focus:ring-[#7A1020]/10 transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#7A1020] hover:bg-[#5A0815] disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <span>{submitting ? 'Submitting Request...' : 'Send Reset Request'}</span>
                    {!submitting && <ArrowRight className="w-4 h-4 text-amber-200" />}
                  </button>

                  <div className="pt-4 border-t border-stone-200 text-center text-xs text-stone-600">
                    Remember your password?{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('login')}
                      className="font-bold text-[#7A1020] hover:underline"
                    >
                      Login here
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
