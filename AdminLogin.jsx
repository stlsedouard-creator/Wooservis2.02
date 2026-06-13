import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Shield, ArrowLeft, AlertCircle, Lock } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useApp } from '../../context/AppContext';
import { toast } from '../../hooks/use-toast';

const AdminLogin = () => {
  const { login, user, authLoading } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  if (!authLoading && user?.role === 'admin') {
    return <Navigate to={user.must_change_password ? '/admin/change-password' : '/admin'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const u = await login(email, password);
      if (u.role !== 'admin') {
        setErr('Accès refusé : ce compte n\'est pas administrateur.');
        setLoading(false);
        return;
      }
      toast({ title: 'Bienvenue admin', description: u.email });
      navigate(u.must_change_password ? '/admin/change-password' : '/admin');
    } catch (e) {
      setErr(e.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-1" /> Retour
        </Link>

        <div className="p-8 rounded-2xl border border-violet-500/30 bg-card">
          <div className="text-center mb-6">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-violet-500/15 items-center justify-center mb-3">
              <Shield className="w-7 h-7 text-violet-400" />
            </div>
            <h1 className="text-2xl font-bold">Espace Administrateur</h1>
            <p className="text-sm text-muted-foreground mt-1">Accès réservé</p>
          </div>

          {err && (
            <div className="mb-4 p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{err}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="font-semibold">Email administrateur</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-11" required autoComplete="username" />
            </div>
            <div>
              <Label className="font-semibold">Mot de passe</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-11" required autoComplete="current-password" />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11 bg-violet-500 hover:bg-violet-600 text-white">
              <Lock className="w-4 h-4 mr-2" /> {loading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
