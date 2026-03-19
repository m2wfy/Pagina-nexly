import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { motion } from 'framer-motion';
import { auth } from '../utils/auth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader } from '../components/ui/card';
import { toast } from 'sonner';
import logo from '../../assets/nexly_logo_final.png';
import { ForgotPasswordDialog } from '../components/ForgotPasswordDialog';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotDialog, setShowForgotDialog] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Check if user is banned before attempting login
    if (auth.isBanned(email)) {
      toast.error('Tu cuenta ha sido suspendida. Contacta con el soporte de Nexly.');
      setLoading(false);
      return;
    }

    const result = auth.login(email, password);
    
    if (result.success) {
      toast.success('Inicio de sesión exitoso');
      navigate('/dashboard');
    } else {
      toast.error(result.error || 'Error al iniciar sesión');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-slate-50 dark:bg-[#0B0F19] transition-colors duration-500 overflow-hidden px-4">
      {/* Subtle modern background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[420px] z-10"
      >
        <Card className="w-full bg-white dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden rounded-[2.5rem]">
          <CardHeader className="space-y-2 text-center pb-6 pt-10">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              className="flex justify-center mb-6"
            >
              <div className="relative group cursor-pointer inline-block">
                <img src={logo} alt="Nexly" className="relative h-14 drop-shadow-sm transition-transform duration-500 group-hover:scale-105" />
              </div>
            </motion.div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Bienvenido de nuevo
            </h1>
            <CardDescription className="text-slate-500 dark:text-slate-400 font-medium">
              Ingresa a tu cuenta para continuar
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-10">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 dark:text-slate-300 ml-1 text-sm font-semibold">Correo electrónico</Label>
                <div className="relative group">
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:ring-indigo-500/30 focus-visible:ring-offset-0 focus-visible:border-indigo-500 transition-all duration-300 h-12 px-4 shadow-sm rounded-xl font-medium"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label htmlFor="password" className="text-slate-700 dark:text-slate-300 text-sm font-semibold">Contraseña</Label>
                  <button 
                    type="button"
                    onClick={() => setShowForgotDialog(true)}
                    className="text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    ¿La olvidaste?
                  </button>
                </div>
                <div className="relative group">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:ring-indigo-500/30 focus-visible:ring-offset-0 focus-visible:border-indigo-500 transition-all duration-300 h-12 px-4 shadow-sm rounded-xl font-medium"
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 mt-6 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all duration-300 hover:shadow-lg active:scale-[0.98]" 
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Entrando...
                  </div>
                ) : 'Entrar a Nexly'}
              </Button>
            </form>
            <div className="mt-8 text-center text-[13px] font-medium text-slate-500">
              ¿No tienes una cuenta?{' '}
              <Link to="/register" className="text-slate-900 dark:text-indigo-400 font-bold hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                Regístrate ahora
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <ForgotPasswordDialog 
        open={showForgotDialog} 
        onOpenChange={setShowForgotDialog} 
      />
    </div>
  );
}