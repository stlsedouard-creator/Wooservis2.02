import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Bitcoin } from 'lucide-react';
import { auth as authApi } from '../lib/api';
import { useApp } from '../context/AppContext';
import { toast } from '../hooks/use-toast';

/**
 * Reads `session_id` from the URL fragment (#session_id=...) right after
 * returning from Emergent's Google OAuth flow, exchanges it on the backend
 * for our own JWT, persists the user state, then redirects.
 *
 * REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
 */
const AuthCallback = () => {
  const navigate = useNavigate();
  const { setUserFromGoogle } = useApp();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const hash = window.location.hash || '';
    const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
    const sessionId = params.get('session_id');

    if (!sessionId) {
      navigate('/login', { replace: true });
      return;
    }

    (async () => {
      try {
        const { token, user } = await authApi.googleSession(sessionId);
        localStorage.setItem('woo_token', token);
        if (setUserFromGoogle) setUserFromGoogle(user);
        toast({ title: 'Connecté avec Google', description: `Bienvenue ${user.name || user.email}` });
        // Clean the fragment from history then redirect
        window.history.replaceState(null, '', window.location.pathname);
        navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
      } catch (e) {
        toast({ title: 'Échec de la connexion Google', description: e.message, variant: 'destructive' });
        navigate('/login', { replace: true });
      }
    })();
  }, [navigate, setUserFromGoogle]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
      <div className="w-14 h-14 rounded-xl bg-violet-500 flex items-center justify-center">
        <Bitcoin className="w-7 h-7 text-white" />
      </div>
      <h1 className="text-2xl font-bold">Connexion en cours…</h1>
      <p className="text-sm text-muted-foreground">Validation de votre session Google.</p>
      <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
    </div>
  );
};

export default AuthCallback;
