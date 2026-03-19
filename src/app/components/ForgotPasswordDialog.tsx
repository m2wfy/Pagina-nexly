import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { auth } from '../utils/auth';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, KeyRound, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

interface ForgotPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Step = 'email' | 'code' | 'password' | 'success';

export function ForgotPasswordDialog({ open, onOpenChange }: ForgotPasswordDialogProps) {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const result = auth.requestPasswordReset(email);
    if (result.success) {
      toast.success('Código enviado correctamente');
      // For demo purposes, we show the code in a specialized toast
      toast(`Tu código de verificación es: ${result.code}`, {
        description: 'En una app real, esto llegaría a tu correo.',
        duration: 10000,
        icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />,
      });
      setStep('code');
    } else {
      toast.error(result.error || 'Error al solicitar el código');
    }
    setLoading(false);
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error('El código debe tener 6 dígitos');
      return;
    }
    setStep('password');
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const result = auth.resetPasswordWithCode(email, code, newPassword);
    if (result.success) {
      setStep('success');
      toast.success('Contraseña restablecida con éxito');
    } else {
      toast.error(result.error || 'Error al restablecer la contraseña');
    }
    setLoading(false);
  };

  const resetForm = () => {
    setStep('email');
    setEmail('');
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if(!v) resetForm(); else onOpenChange(v); }}>
      <DialogContent className="max-w-[400px] p-0 overflow-hidden bg-white dark:bg-slate-900 border-0 rounded-[2.5rem] shadow-2xl">
        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 'email' && (
              <motion.div
                key="email"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4">
                    <Mail className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white">Recuperar acceso</DialogTitle>
                  <DialogDescription className="text-slate-500 dark:text-slate-400 font-medium">
                    Ingresa tu correo para recibir un código de verificación.
                  </DialogDescription>
                </div>

                <form onSubmit={handleRequestCode} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email" className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Correo electrónico</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      placeholder="tu@ejemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <Button disabled={loading} className="w-full h-12 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:scale-[1.02] transition-all font-bold">
                    {loading ? 'Enviando...' : 'Enviar código'}
                    {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 'code' && (
              <motion.div
                key="code"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 rounded-2xl flex items-center justify-center mb-4">
                    <ShieldCheck className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white">Verifica tu identidad</DialogTitle>
                  <DialogDescription className="text-slate-500 dark:text-slate-400 font-medium">
                    Hemos enviado un código a <span className="text-indigo-600 font-bold">{email}</span>
                  </DialogDescription>
                </div>

                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="verification-code" className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Código de 6 dígitos</Label>
                    <Input
                      id="verification-code"
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      required
                      className="h-14 text-center text-2xl font-black tracking-[0.5rem] rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <Button className="w-full h-12 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:scale-[1.02] transition-all font-bold">
                    Verificar código
                  </Button>
                  <button 
                    type="button"
                    onClick={() => setStep('email')}
                    className="w-full text-center text-xs font-bold text-slate-400 hover:text-indigo-500 transition-colors uppercase tracking-widest"
                  >
                    Volver atrás
                  </button>
                </form>
              </motion.div>
            )}

            {step === 'password' && (
              <motion.div
                key="password"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-4">
                    <KeyRound className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white">Nueva contraseña</DialogTitle>
                  <DialogDescription className="text-slate-500 dark:text-slate-400 font-medium">
                    Crea una contraseña segura que no hayas usado antes.
                  </DialogDescription>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-password" className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Nueva contraseña</Label>
                      <Input
                        id="new-password"
                        type="password"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-reset-password" className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Confirmar contraseña</Label>
                      <Input
                        id="confirm-reset-password"
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                  <Button disabled={loading} className="w-full h-12 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:scale-[1.02] transition-all font-bold">
                    {loading ? 'Restableciendo...' : 'Restablecer contraseña'}
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4 space-y-6"
              >
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">¡Todo listo!</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-medium">
                    Tu contraseña ha sido actualizada. Ya puedes iniciar sesión.
                  </p>
                </div>
                <Button onClick={resetForm} className="w-full h-12 rounded-xl bg-slate-900 dark:bg-indigo-600 font-bold">
                  Ir al Login
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
