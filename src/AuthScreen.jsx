import { useState } from 'react';
import { Activity, Dumbbell, LogIn, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

export default function AuthScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signIn = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Konfigurasi Supabase belum tersedia. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY pada environment aplikasi.');
      return;
    }
    setBusy(true);
    setError('');
    // GitHub Pages hosts this project under /diiigym/, not at the domain root.
    // Use an explicit production URL so OAuth never falls back to https://senandiiika-ctrl.github.io/.
    const redirectTo = import.meta.env.PROD
      ? 'https://senandiiika-ctrl.github.io/diiigym/'
      : new URL(import.meta.env.BASE_URL, window.location.origin).toString();

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (authError) {
      setError(authError.message);
      setBusy(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark"><Dumbbell size={21}/></span><strong>diii<span>GYM</span></strong></div>
        <div className="auth-illustration"><Activity size={36}/></div>
        <p className="eyebrow">YOUR PERSONAL FITNESS SPACE</p>
        <h1>Train with purpose.<br/><span>Live with balance.</span></h1>
        <p className="auth-description">Satu tempat untuk mengatur latihan, nutrisi, hidrasi, dan progres fat loss kamu.</p>
        <button className="google-signin" onClick={signIn} disabled={busy}>
          <LogIn size={17}/>{busy ? 'Menghubungkan...' : 'Lanjutkan dengan Google'}
        </button>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="auth-privacy"><ShieldCheck size={15}/> Data fitness kamu hanya dapat diakses oleh akunmu.</div>
        <p className="auth-footnote">diiiGYM · Built for consistency</p>
      </section>
    </main>
  );
}
