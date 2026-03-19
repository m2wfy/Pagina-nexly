import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Mail, Shield, ChevronRight, User } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar';
import { auth } from '../utils/auth';
import { useTheme } from '../utils/useTheme';
import { Moon, Sun } from 'lucide-react';

export default function Settings() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<'main' | 'password' | 'email' | 'privacy'>('main');
  const { isDark, toggle: toggleTheme } = useTheme();
  
  // States for Password Change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // States for Email Change
  const [newEmail, setNewEmail] = useState('');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1
      }
    }
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Las nuevas contraseñas no coinciden');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }

    const result = auth.updatePassword(currentPassword, newPassword);
    if (result.success) {
      toast.success('Contraseña actualizada correctamente');
      setActiveSection('main');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      toast.error(result.error);
    }
  };

  const handleEmailChange = () => {
    if (!newEmail || !emailCurrentPassword) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    // Basic email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      toast.error('Por favor ingresa un correo electrónico válido');
      return;
    }

    const result = auth.updateEmail(emailCurrentPassword, newEmail);
    if (result.success) {
      toast.success('Correo electrónico actualizado correctamente');
      setActiveSection('main');
      setNewEmail('');
      setEmailCurrentPassword('');
    } else {
      toast.error(result.error);
    }
  };
    
  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  const renderMainSettings = () => (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      <Card
        className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-0 shadow-sm rounded-2xl"
        onClick={() => setActiveSection('password')}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
              <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Cambiar contraseña</CardTitle>
              <CardDescription className="text-xs">Actualiza tu clave de acceso</CardDescription>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </CardHeader>
      </Card>

      <Card
        className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-0 shadow-sm rounded-2xl"
        onClick={() => setActiveSection('email')}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <Mail className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Cambiar correo electrónico</CardTitle>
              <CardDescription className="text-xs">Gestiona tu dirección de contacto</CardDescription>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </CardHeader>
      </Card>

      <Card
        className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-0 shadow-sm rounded-2xl"
        onClick={() => setActiveSection('privacy')}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Privacidad y Seguridad</CardTitle>
              <CardDescription className="text-xs">Controla quién ve tu contenido</CardDescription>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </CardHeader>
      </Card>

      <div className="pt-4 pb-2">
        <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-4">Apariencia</h3>
      </div>

      <Card className="border-0 shadow-sm rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              {isDark ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
            </div>
            <div>
              <CardTitle className="text-base font-bold">Modo Oscuro</CardTitle>
              <CardDescription className="text-xs">Cambia el aspecto visual de la plataforma</CardDescription>
            </div>
          </div>
          <Switch checked={isDark} onCheckedChange={toggleTheme} />
        </CardHeader>
      </Card>
    </motion.div>
  );

  const renderPasswordSettings = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setActiveSection('main')} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-bold">Cambiar contraseña</h2>
      </div>
      
      <Card className="border-0 shadow-md rounded-2xl">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-pass">Contraseña actual</Label>
            <Input 
              id="current-pass" 
              type="password" 
              placeholder="••••••••" 
              className="rounded-xl"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-pass">Nueva contraseña</Label>
            <Input 
              id="new-pass" 
              type="password" 
              placeholder="••••••••" 
              className="rounded-xl"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-pass">Confirmar nueva contraseña</Label>
            <Input 
              id="confirm-pass" 
              type="password" 
              placeholder="••••••••" 
              className="rounded-xl"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button 
            className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white transition-all rounded-xl py-6 font-bold"
            onClick={handlePasswordChange}
          >
            Guardar cambios
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderEmailSettings = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setActiveSection('main')} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-bold">Correo electrónico</h2>
      </div>
      
      <Card className="border-0 shadow-md rounded-2xl">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Nueva dirección de correo</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="usuario@ejemplo.com" 
              className="rounded-xl"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email-pass">Confirma con tu contraseña</Label>
            <Input 
              id="email-pass" 
              type="password" 
              placeholder="••••••••" 
              className="rounded-xl"
              value={emailCurrentPassword}
              onChange={(e) => setEmailCurrentPassword(e.target.value)}
            />
          </div>
          <Button 
            className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white transition-all rounded-xl py-6 font-bold"
            onClick={handleEmailChange}
          >
            Actualizar correo
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );

  const renderPrivacySettings = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-2 mb-6">
        <Button variant="ghost" size="icon" onClick={() => setActiveSection('main')} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-bold">Privacidad y Seguridad</h2>
      </div>
      
      <Card className="border-0 shadow-md rounded-2xl">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-bold">Cuenta privada</Label>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Solo tus seguidores podrán ver tus publicaciones
              </p>
            </div>
            <Switch onCheckedChange={(checked) => toast.info(checked ? 'Cuenta cambiada a privada' : 'Cuenta ahora es pública')} />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base font-bold">Proteger publicaciones</Label>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Evita que otros compartan tu contenido
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      <Navbar />
      
      <main className="max-w-3xl mx-auto pt-28 pb-12 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tight mb-2 bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
            Configuración
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Administra tu cuenta y preferencias de seguridad
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {activeSection === 'main' && renderMainSettings()}
          {activeSection === 'password' && renderPasswordSettings()}
          {activeSection === 'email' && renderEmailSettings()}
          {activeSection === 'privacy' && renderPrivacySettings()}
        </div>
      </main>
    </div>
  );
}
