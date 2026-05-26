import { useState, type FormEvent } from 'react';
import { BookOpen, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function AdminSetupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Sign up the admin user
    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      // If user exists, try sign in and elevate
      if (signUpError.message.includes('already registered')) {
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) { setError(signInError.message); setLoading(false); return; }
        // Insert into admin_users using the session
        const { error: adminError } = await supabase
          .from('admin_users')
          .upsert({ id: signInData.user!.id, email });
        if (adminError) { setError(adminError.message); setLoading(false); return; }
        await supabase.auth.signOut();
        setDone(true);
      } else {
        setError(signUpError.message);
      }
      setLoading(false);
      return;
    }

    if (data.user) {
      // Insert into admin_users
      const { error: adminError } = await supabase
        .from('admin_users')
        .upsert({ id: data.user.id, email });
      if (adminError) { setError(adminError.message); setLoading(false); return; }
      await supabase.auth.signOut();
      setDone(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-700 mb-4">
            <BookOpen size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-serif font-semibold text-white">Admin Setup</h1>
          <p className="text-slate-400 text-sm mt-1">Create your admin account</p>
        </div>

        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8">
          {done ? (
            <div className="text-center py-4">
              <CheckCircle size={48} className="text-emerald-400 mx-auto mb-4" />
              <h2 className="text-white font-semibold text-lg mb-2">Admin account created!</h2>
              <p className="text-slate-400 text-sm mb-6">You can now sign in at the admin login page.</p>
              <a
                href="/admin/login"
                className="inline-flex items-center justify-center px-6 py-3 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
              >
                Go to Admin Login
              </a>
            </div>
          ) : (
            <>
              <div className="bg-amber-900/30 border border-amber-800 text-amber-300 rounded-xl px-4 py-3 mb-5 text-xs">
                This page creates the first admin account. Remove or disable this route after setup.
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-900/30 border border-red-800 text-red-300 rounded-xl px-4 py-3 mb-5 text-sm">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSetup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Admin Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
                    placeholder="admin@yourdomain.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
                    placeholder="Min 8 characters"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-xl transition-all text-sm"
                >
                  {loading ? 'Creating...' : 'Create Admin Account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
