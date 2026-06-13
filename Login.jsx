import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Bitcoin, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { useApp } from '../context/AppContext';
import { toast } from '../hooks/use-toast';

const Login = () => {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const { t, login, register } = useApp();
  const navigate = useNavigate();

  const [signin, setSignin] = useState({ email: '', password: '' });
  const [signup, setSignup] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr('');
    if (!signin.email || !signin.password) { setErr('Email et mot de passe requis'); return; }
    setLoading(true);
    try {
      const u = await login(signin.email, signin.password);
      toast({ title: 'Connecté !', description: `Bienvenue ${u.name || u.email}` });
      // Auto-redirect: admin -> dashboard (or password change), regular user -> redirect param
      if (u.role === 'admin') {
        navigate(u.must_change_password ? '/admin/change-password' : '/admin');
      } else {
        navigate(redirect);
      }
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr('');
    if (!signup.email || !signup.password) { setErr('Email et mot de passe requis'); return; }
    if (signup.password.length < 8) { setErr('Le mot de passe doit contenir au moins 8 caractères'); return; }
    if (signup.password !== signup.confirm) { setErr('Les mots de passe ne correspondent pas'); return; }
    setLoading(true);
    try {
      await register(signup.email, signup.password, signup.name);
      toast({ title: 'Compte créé !', description: 'Bienvenue sur Wooservis' });
      navigate(redirect);
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] max-w-md mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center">
            <Bitcoin className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-bold">Wooservis</span>
        </div>
        <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" /> {t('back')}
        </Link>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">{t('welcome')}</h1>
        <p className="text-muted-foreground">{t('loginSub')}</p>
      </div>

      {err && (
        <div className="mb-4 p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{err}</span>
        </div>
      )}

      {/* Google sign-in button — Emergent-managed OAuth */}
      {/* REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH */}
      <button
        type="button"
        onClick={() => {
          const redirectUrl = window.location.origin + '/auth/callback';
          window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
        }}
        className="w-full mb-4 h-11 rounded-lg border border-border bg-card hover:bg-secondary transition-colors flex items-center justify-center gap-3 text-sm font-medium"
        data-testid="google-signin-btn"
      >
        <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12c0-6.627 5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24c0 11.045 8.955 20 20 20c11.045 0 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
          <path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"/>
          <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
          <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
        </svg>
        Continuer avec Google
      </button>

      <div className="flex items-center gap-3 mb-4 text-xs text-muted-foreground">
        <div className="flex-1 h-px bg-border" />
        <span>ou</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <Tabs defaultValue="signin" className="w-full">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="signin">{t('signIn')}</TabsTrigger>
          <TabsTrigger value="signup">{t('signUp')}</TabsTrigger>
        </TabsList>

        <TabsContent value="signin" className="mt-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label className="font-semibold">{t('email')}</Label>
              <Input
                type="email" value={signin.email}
                onChange={(e) => setSignin({ ...signin, email: e.target.value })}
                className="mt-2 h-11" autoComplete="email"
              />
            </div>
            <div>
              <Label className="font-semibold">{t('password')}</Label>
              <Input
                type="password" value={signin.password}
                onChange={(e) => setSignin({ ...signin, password: e.target.value })}
                className="mt-2 h-11" autoComplete="current-password"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11 bg-violet-500 hover:bg-violet-600 text-white">
              {loading ? 'Connexion...' : t('signIn')}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="signup" className="mt-6">
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label className="font-semibold">{t('name')}</Label>
              <Input value={signup.name} onChange={(e) => setSignup({ ...signup, name: e.target.value })} className="mt-2 h-11" />
            </div>
            <div>
              <Label className="font-semibold">{t('email')}</Label>
              <Input type="email" value={signup.email} onChange={(e) => setSignup({ ...signup, email: e.target.value })} className="mt-2 h-11" autoComplete="email" />
            </div>
            <div>
              <Label className="font-semibold">{t('password')} <span className="text-xs text-muted-foreground font-normal">(min 8 caractères)</span></Label>
              <Input type="password" value={signup.password} onChange={(e) => setSignup({ ...signup, password: e.target.value })} className="mt-2 h-11" autoComplete="new-password" />
            </div>
            <div>
              <Label className="font-semibold">Confirmer le mot de passe</Label>
              <Input type="password" value={signup.confirm} onChange={(e) => setSignup({ ...signup, confirm: e.target.value })} className="mt-2 h-11" autoComplete="new-password" />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11 bg-violet-500 hover:bg-violet-600 text-white">
              {loading ? 'Création...' : t('signUp')}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Login;
