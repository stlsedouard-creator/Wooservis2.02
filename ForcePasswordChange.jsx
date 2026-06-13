import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert, AlertCircle, KeyRound } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useApp } from '../../context/AppContext';
import { toast } from '../../hooks/use-toast';

const ForcePasswordChange = () => {
  const { user, authLoading, changePassword } = useApp();
  const navigate = useNavigate();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  if (authLoading) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;
  if (!user || user.role !== 'admin') return <Navigate to="/login" replace />;
  if (!user.must_change_password) return <Navigate to="/admin" replace />;

  const validate = (pw) => {
    if (pw.length < 12) return 'Minimum 12 caractères requis pour un compte admin';
    if (!/[A-Z]/.test(pw)) return 'Au moins une majuscule';
    if (!/[a-z]/.test(pw)) return 'Au moins une minuscule';
    if (!/[0-9]/.test(pw)) return 'Au moins un chiffre';
    if (!/[^A-Za-z0-9]/.test(pw)) return 'Au moins un caractère spécial';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    const v = validate(next);
    if (v) { setErr(v); return; }
    if (next !== confirm) { setErr('Les mots de passe ne correspondent pas'); return; }
    setLoading(true);
    try {
      await changePassword(current, next);
      toast({ title: 'Mot de passe modifié', description: 'Bienvenue dans votre espace admin.' });
      navigate('/admin');
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="p-8 rounded-2xl border border-amber-500/30 bg-card">
          <div className="text-center mb-6">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-amber-500/15 items-center justify-center mb-3">
              <ShieldAlert className="w-7 h-7 text-amber-400" />
            </div>
            <h1 className="text-2xl font-bold">Action requise</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Pour votre sécurité, vous devez modifier le mot de passe par défaut avant d&apos;accéder à l&apos;admin.
            </p>
          </div>

          {err && (
            <div className="mb-4 p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{err}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="font-semibold">Mot de passe actuel</Label>
              <Input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} className="mt-2 h-11" required />
            </div>
            <div>
              <Label className="font-semibold">Nouveau mot de passe</Label>
              <Input type="password" value={next} onChange={(e) => setNext(e.target.value)} className="mt-2 h-11" required />
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Min 12 caractères, majuscule, minuscule, chiffre, symbole.
              </p>
            </div>
            <div>
              <Label className="font-semibold">Confirmer le nouveau mot de passe</Label>
              <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-2 h-11" required />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11 bg-violet-500 hover:bg-violet-600 text-white">
              <KeyRound className="w-4 h-4 mr-2" /> {loading ? 'Modification...' : 'Définir le mot de passe'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForcePasswordChange;
