import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from './ui/dialog';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { AlertTriangle, ShieldAlert, Flag } from 'lucide-react';
import { reportsStore } from '../utils/reports';
import { auth } from '../utils/auth';

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetId: string;
  targetType: 'post' | 'user';
  targetAuthor?: string;
  targetContent?: string;
}

const REASONS = [
  'Spam',
  'Acoso o bullying',
  'Contenido inapropiado',
  'Discurso de odio',
  'Información falsa',
  'Propiedad intelectual',
  'Otro motivo'
];

export function ReportModal({ 
  open, 
  onOpenChange, 
  targetId, 
  targetType, 
  targetAuthor, 
  targetContent 
}: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!selectedReason) {
      toast.error('Por favor selecciona un motivo');
      return;
    }

    setIsSubmitting(true);
    const currentUser = auth.getCurrentUser();

    setTimeout(() => {
      reportsStore.add({
        reporterId: currentUser?.email || 'anonymous',
        reporterName: currentUser?.name || 'Anónimo',
        targetId,
        targetType,
        targetContent,
        targetAuthor,
        reason: selectedReason,
      });

      setIsSubmitting(false);
      onOpenChange(false);
      setSelectedReason(null);
      toast.success('Reporte enviado correctamente', {
        description: 'Un moderador revisará el contenido pronto.'
      });
    }, 800);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-0 bg-white dark:bg-slate-900 shadow-2xl p-6 sm:max-w-md">
        <DialogHeader>
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-4">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
          </div>
          <DialogTitle className="text-xl font-black text-slate-900 dark:text-white">
            Reportar {targetType === 'post' ? 'Publicación' : 'Usuario'}
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400 font-medium">
            Ayúdanos a mantener Nexly seguro. ¿Por qué estás reportando esto?
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-2 py-4">
          {REASONS.map((reason) => (
            <button
              key={reason}
              onClick={() => setSelectedReason(reason)}
              className={`flex items-center gap-3 p-3.5 rounded-2xl text-sm font-bold transition-all border ${
                selectedReason === reason
                  ? 'bg-indigo-500/10 border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${selectedReason === reason ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'}`} />
              {reason}
            </button>
          ))}
        </div>

        <DialogFooter className="flex gap-2 sm:justify-end mt-2">
          <Button 
            variant="ghost" 
            className="rounded-xl font-bold px-6" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button 
            className="bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold px-8 shadow-lg shadow-red-500/25 gap-2"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            <Flag className="w-4 h-4" />
            {isSubmitting ? 'Enviando...' : 'Enviar Reporte'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
