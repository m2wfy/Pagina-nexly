import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Camera } from 'lucide-react';
import { auth } from '../utils/auth';
import { toast } from 'sonner';

interface ProfileEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProfileUpdate: () => void;
}

export function ProfileEditDialog({ open, onOpenChange, onProfileUpdate }: ProfileEditDialogProps) {
  const user = auth.getCurrentUser();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [website, setWebsite] = useState(user?.website || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || '');

  useEffect(() => {
    if (open && user) {
      setName(user.name);
      setBio(user.bio || '');
      setLocation(user.location || '');
      setWebsite(user.website || '');
      setAvatarUrl(user.avatar || '');
    }
  }, [open, user?.email]); // Re-sync when open or user changes (by email ID)

  const handleSave = () => {
    const result = auth.updateProfile({
      name,
      bio,
      location,
      website,
      avatar: avatarUrl,
    });

    if (result.success) {
      toast.success('Perfil actualizado correctamente');
      onProfileUpdate();
      onOpenChange(false);
    } else {
      toast.error('Error al actualizar el perfil');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('La imagen es demasiado grande. Máximo 2MB.');
        return;
      }

      const reader = new FileReader();
      const toastId = toast.loading('Procesando imagen...');
      
      reader.onloadstart = () => {
        // Just to be sure it's working
      };

      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        toast.dismiss(toastId);
        toast.success('Imagen cargada correctamente');
      };

      reader.onerror = () => {
        toast.dismiss(toastId);
        toast.error('Error al leer el archivo');
      };

      reader.readAsDataURL(file);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
          <DialogDescription>
            Actualiza tu información personal y foto de perfil
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="relative group">
              <div className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 animate-gradient-xy">
                <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-xl">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-indigo-50 dark:bg-indigo-900/30">
                      <span className="text-indigo-600 dark:text-indigo-400 text-4xl font-black">
                        {name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <label
                htmlFor="avatar-upload"
                className="absolute bottom-1 right-1 w-9 h-9 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 transition-all z-10"
              >
                <Camera className="w-5 h-5" />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>
            <div className="text-center">
              <h4 className="font-bold text-slate-900 dark:text-white">Foto de perfil</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">JPG, PNG o GIF. Máx 2MB.</p>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-slate-500">Nombre completo</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Escribe tu nombre..."
              className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
            />
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-xs font-bold uppercase tracking-wider text-slate-500">Biografía</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Un poco sobre ti..."
              rows={3}
              className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50 focus:ring-2 focus:ring-indigo-500 transition-all font-medium resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="text-xs font-bold uppercase tracking-wider text-slate-500">Ubicación</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ej: Madrid, ES"
                className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              />
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Label htmlFor="website" className="text-xs font-bold uppercase tracking-wider text-slate-500">Sitio web</Label>
              <Input
                id="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="tusitio.com"
                className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50 focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-6">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 rounded-xl font-bold py-6 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
              Cancelar
            </Button>
            <Button onClick={handleSave} className="flex-1 rounded-xl font-bold py-6 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20">
              Guardar cambios
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}