import { useRef, useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Search, ArrowLeft, Send, MoreVertical, Phone, Video, Image as ImageIcon, Smile, Plus, Mic, Sticker, X, UserPlus, PhoneOff, VideoOff, Maximize2, Play, Pause, Trash2, ShieldAlert, UserX, Flag } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Contact {
  id: string;
  name: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  avatar?: string;
}

interface Message {
  id: string;
  text?: string;
  image?: string;
  voiceUrl?: string;
  duration?: string;
  type?: 'text' | 'image' | 'call' | 'voice';
  sender: 'me' | 'other';
  time: string;
}

interface MessagesPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MessagesPanel({ open, onOpenChange }: MessagesPanelProps) {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messageText, setMessageText] = useState('');
  const [conversations, setConversations] = useState<Record<string, Message[]>>({
    '1': [
      { id: 'm1', text: '¡Hola! ¿Cómo va todo?', sender: 'other', time: '10:30' },
      { id: 'm2', text: '¡Todo bien por aquí! ¿Y tú?', sender: 'me', time: '10:32' },
    ],
    '2': [
      { id: 'c1', text: '¿Viste el partido de ayer?', sender: 'other', time: '09:15' },
    ],
    '3': [
      { id: 'a1', text: 'La reunión se movió para las 4', sender: 'other', time: '11:00' },
    ],
    '4': [
      { id: 'd1', text: 'Confirmado el diseño final', sender: 'other', time: '13:20' },
    ]
  });
  const [isTyping, setIsTyping] = useState(false);
  const [activeCall, setActiveCall] = useState<'voice' | 'video' | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  // New States for Block/Report
  const [blockedContacts, setBlockedContacts] = useState<string[]>([]);
  const [reportSuccess, setReportSuccess] = useState(false);
  
  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [isPreparingRecording, setIsPreparingRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  const emojis = ['❤️', '😂', '😮', '😢', '😡', '👍', '🔥', '✨', '🙌', '🙏', '😊', '😍', '🤔', '😎', '🚀', '💯'];

  const contacts: Contact[] = [
    {
      id: '1',
      name: 'María García',
      lastMessage: '¡Hola! ¿Cómo va todo?',
      time: 'Justo ahora',
      unread: 0,
      online: true,
    },
    {
      id: '2',
      name: 'Carlos Rodríguez',
      lastMessage: '¿Viste el partido de ayer?',
      time: '12 min',
      unread: 1,
      online: true,
    },
    {
      id: '3',
      name: 'Ana López',
      lastMessage: 'La reunión se movió para las 4',
      time: '2 h',
      unread: 0,
      online: true,
    },
    {
      id: '4',
      name: 'Diego Martínez',
      lastMessage: 'Confirmado el diseño final',
      time: '5 h',
      unread: 0,
      online: false,
    },
  ];

  const handleContactClick = (contact: Contact) => {
    setSelectedContact(contact);
  };

  const getAssistantResponse = (contactName: string, userMessage: string) => {
    const responses: Record<string, string[]> = {
      'María García': [
        "¡Qué bueno saber de ti!",
        "Totalmente de acuerdo contigo.",
        "¿Me podrías contar más sobre eso?",
        "¡Genial! Me encanta esa idea.",
        "Lo revisaré enseguida y te aviso."
      ],
      'Carlos Rodríguez': [
        "Interesante punto, no lo había visto así.",
        "Dale, me parece perfecto.",
        "¿A qué hora te viene mejor?",
        "Mañana lo vemos con más detalle.",
        "¡Buenísimo! Quedamos así."
      ],
      'Ana López': [
        "Gracias por avisarme ✨",
        "Lo voy a tener en cuenta para el próximo paso.",
        "¿Necesitas ayuda con algo más?",
        "¡Qué alegría! Felicitaciones.",
        "Cualquier cosa me escribes por aquí."
      ],
      'Diego Martínez': [
        "Entendido, procedo con los cambios.",
        "Ya estoy en eso, dame unos minutos.",
        "¿Lo compartimos con el resto del equipo?",
        "Buena observación.",
        "Te lo envío por correo en un momento."
      ]
    };

    const contactResponses = responses[contactName] || ["¡Entendido!", "Claro, cuenta con ello.", "Te respondo en breve."];
    return contactResponses[Math.floor(Math.random() * contactResponses.length)];
  };

  const handleSendMessage = (text?: string, imageUrl?: string, voiceUrl?: string, duration?: string) => {
    if ((!text?.trim() && !imageUrl && !voiceUrl) || !selectedContact) return;
    
    const contactId = selectedContact.id;
    const newMessage: Message = {
      id: Date.now().toString(),
      text: text,
      image: imageUrl,
      voiceUrl: voiceUrl,
      duration: duration,
      type: voiceUrl ? 'voice' : (imageUrl ? 'image' : 'text'),
      sender: 'me',
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };
    
    setConversations(prev => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), newMessage]
    }));
    if (text) setMessageText('');

    // Simulate response
    setTimeout(() => {
      setIsTyping(true);
      
      setTimeout(() => {
        const isVoiceResponse = Math.random() > 0.7 && !voiceUrl;
        const responseText = isVoiceResponse ? undefined : getAssistantResponse(selectedContact.name, text || '');
        const responseVoiceUrl = isVoiceResponse ? "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" : undefined; // Placeholder
        const responseDuration = isVoiceResponse ? "0:15" : undefined;

        const responseMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: responseText,
          voiceUrl: responseVoiceUrl,
          duration: responseDuration,
          type: isVoiceResponse ? 'voice' : 'text',
          sender: 'other',
          time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        };
        
        setConversations(prev => ({
          ...prev,
          [contactId]: [...(prev[contactId] || []), responseMessage]
        }));
        setIsTyping(false);
      }, 1500 + Math.random() * 2000);
    }, 500);
  };

  const startRecording = async () => {
    try {
      setIsPreparingRecording(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Check for supported MIME types
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') 
        ? 'audio/webm' 
        : MediaRecorder.isTypeSupported('audio/ogg') 
          ? 'audio/ogg' 
          : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        if (audioChunksRef.current.length === 0) return;
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const audioUrl = URL.createObjectURL(audioBlob);
        const duration = formatTime(recordingTime);
        handleSendMessage(undefined, undefined, audioUrl, duration);
        stream.getTracks().forEach(track => track.stop());
      };

      // Use a small timeslice to ensure data is captured periodically
      recorder.start(100); 
      setIsRecording(true);
      setIsPreparingRecording(false);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Microphone Access Error:", err.name, err.message, err);
      setIsPreparingRecording(false);
      
      // Detailed error messages with the actual error name for debugging
      let errorMsg = `Error (${err.name}): No se pudo acceder al micrófono.`;
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = "Permiso denegado. Haz clic en el ícono del CANDADO (izq. de la URL) y cambia 'Bloquear' por 'Permitir' en Micrófono.";
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = "No se detectó ningún micrófono. Revisa si está bien conectado o si Windows lo reconoce.";
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMsg = "El micrófono está en uso por otra App o bloqueado por la configuración de privacidad de Windows.";
      } else if (!window.isSecureContext) {
        errorMsg = "La grabación de voz requiere una conexión SEGURA (HTTPS o localhost).";
      }

      toast.error(errorMsg, { duration: 6000 });

      // FALLBACK: Only if it's NOT a permission error, we allow mock mode to at least show the UI
      if (err.name !== 'NotAllowedError') {
        console.warn("Iniciando grabación simulada (fallback)...");
        setIsRecording(true);
        setRecordingTime(0);
        timerRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
        
        mediaRecorderRef.current = {
          stop: () => {
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
            const mockAudioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
            const duration = formatTime(recordingTime);
            handleSendMessage(undefined, undefined, mockAudioUrl, duration);
          }
        } as any;
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      audioChunksRef.current = [];
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleBlock = () => {
    if (!selectedContact) return;
    setBlockedContacts(prev => 
      prev.includes(selectedContact.id) 
        ? prev.filter(id => id !== selectedContact.id)
        : [...prev, selectedContact.id]
    );
  };

  const handleReport = () => {
    setReportSuccess(true);
    setTimeout(() => setReportSuccess(false), 3000);
  };

  const handleSendImage = () => {
    // Simulated image selection
    const mockImages = [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
      'https://images.unsplash.com/photo-1532274402911-5a3b027c18b3?w=800&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80'
    ];
    const randomImage = mockImages[Math.floor(Math.random() * mockImages.length)];
    handleSendMessage(undefined, randomImage);
  };

  const handleEmojiClick = (emoji: string) => {
    setMessageText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const currentMessages = selectedContact ? (conversations[selectedContact.id] || []) : [];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:w-[500px] p-0 border-l border-white/10 dark:bg-slate-900/95 backdrop-blur-2xl">
        <AnimatePresence mode="wait">
          {!selectedContact ? (
            <motion.div 
              key="contact-list"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full"
            >
              <SheetHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <SheetTitle className="text-2xl font-black tracking-tight">Mensajes</SheetTitle>
                  <Button variant="ghost" size="icon" className="rounded-xl">
                    <MoreVertical className="w-5 h-5 text-slate-400" />
                  </Button>
                </div>
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <Input 
                    placeholder="Buscar chats..." 
                    className="pl-10 bg-slate-50 dark:bg-slate-800/50 border-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-indigo-500/20 transition-all" 
                  />
                </div>
              </SheetHeader>

              <ScrollArea className="flex-1 px-2">
                <div className="p-2 space-y-1">
                  {contacts.map((contact, idx) => (
                    <motion.div
                      key={contact.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleContactClick(contact)}
                      className="group flex gap-4 p-4 rounded-[2rem] hover:bg-white dark:hover:bg-slate-800 hover:shadow-xl hover:shadow-indigo-500/5 cursor-pointer transition-all duration-300 active:scale-95"
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[1.25rem] flex items-center justify-center shadow-lg overflow-hidden group-hover:scale-105 transition-transform duration-300">
                          <img 
                            src={`https://ui-avatars.com/api/?name=${contact.name}&background=transparent&color=fff`} 
                            alt={contact.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {contact.online && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 border-3 border-white dark:border-slate-900 rounded-full shadow-sm"></div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 py-1">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {contact.name}
                          </p>
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                            {contact.time}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                            {contact.lastMessage}
                          </p>
                          {contact.unread > 0 && (
                            <motion.span 
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="bg-indigo-600 text-white text-[10px] font-black rounded-xl px-2 py-0.5 shadow-lg shadow-indigo-500/30"
                            >
                              {contact.unread}
                            </motion.span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </motion.div>
          ) : (
            <motion.div 
              key="chat-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full flex flex-col bg-slate-50 dark:bg-slate-950/20"
            >
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedContact(null)}
                  className="rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md overflow-hidden">
                      <img 
                        src={`https://ui-avatars.com/api/?name=${selectedContact.name}&background=transparent&color=fff`} 
                        alt={selectedContact.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {selectedContact.online && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{selectedContact.name}</p>
                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">
                      {selectedContact.online ? 'En línea' : 'Fuera de línea'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button onClick={() => setActiveCall('voice')} variant="ghost" size="icon" className="rounded-xl w-9 h-9 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-indigo-500 transition-colors">
                    <Phone className="w-5 h-5" />
                  </Button>
                        <Button onClick={() => setActiveCall('video')} variant="ghost" size="icon" className="rounded-full w-10 h-10 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10">
                          <Video className="w-5 h-5" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-full w-10 h-10 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                              <MoreVertical className="w-5 h-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl">
                            <DropdownMenuItem onClick={handleReport} className="cursor-pointer flex items-center gap-2 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                              <Flag className="w-4 h-4 text-orange-500" />
                              <span>Reportar usuario</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                            <DropdownMenuItem onClick={toggleBlock} className={`cursor-pointer flex items-center gap-2 p-2.5 rounded-lg ${
                              blockedContacts.includes(selectedContact.id) 
                                ? 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20' 
                                : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                            }`}>
                              <UserX className="w-4 h-4" />
                              <span>{blockedContacts.includes(selectedContact.id) ? 'Desbloquear' : 'Bloquear usuario'}</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
              </div>
              
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                  {currentMessages.map((message, idx) => {
                    const nextMessage = currentMessages[idx + 1];
                    const isLastInGroup = !nextMessage || nextMessage.sender !== message.sender;
                    
                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex flex-col ${message.sender === 'me' ? 'items-end' : 'items-start'} max-w-[80%]`}>
                          <div
                            className={`shadow-sm transition-all duration-300 ${
                              message.sender === 'me'
                                ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-[1.25rem] rounded-tr-[0.25rem] shadow-indigo-500/20'
                                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-[1.25rem] rounded-tl-[0.25rem] border border-slate-100 dark:border-slate-700'
                            } ${message.image ? 'p-1 overflow-hidden' : 'px-4 py-2.5'}`}
                          >
                            {message.image ? (
                              <div className="relative group">
                                <img src={message.image} alt="Sent" className="max-w-full rounded-[1rem] object-cover max-h-[300px]" />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-[1rem] flex items-center justify-center">
                                  <Maximize2 className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                              </div>
                            ) : message.voiceUrl ? (
                              <AudioBubble url={message.voiceUrl} duration={message.duration || '0:00'} isMe={message.sender === 'me'} />
                            ) : (
                              <p className="text-[14px] leading-relaxed font-medium">{message.text}</p>
                            )}
                          </div>
                          {isLastInGroup && (
                            <span className="text-[10px] font-bold text-slate-400 mt-1.5 px-1 uppercase tracking-widest opacity-60">
                              {message.time}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                  
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-start"
                    >
                      <div className="bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700 shadow-sm">
                        <div className="flex gap-1">
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6 }}
                            className="w-1.5 h-1.5 bg-indigo-500 rounded-full"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                            className="w-1.5 h-1.5 bg-indigo-500 rounded-full"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                            className="w-1.5 h-1.5 bg-indigo-500 rounded-full"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </ScrollArea>
              
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
                <AnimatePresence mode="wait">
                  {reportSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="absolute top-[-50px] left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 z-50 whitespace-nowrap"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      Reporte enviado a moderación
                    </motion.div>
                  )}
                  {blockedContacts.includes(selectedContact.id) ? (
                    <motion.div
                      key="blocked-ui"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-4 bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700"
                    >
                      <UserX className="w-8 h-8 text-slate-300 mb-2" />
                      <p className="text-sm font-medium text-slate-500 italic">Has bloqueado a este usuario</p>
                      <Button onClick={toggleBlock} variant="link" className="text-indigo-500 text-xs mt-1 h-auto p-0">Desbloquear para chatear</Button>
                    </motion.div>
                  ) : isRecording ? (
                    <motion.div 
                      key="recording-ui"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="flex items-center gap-4 bg-red-50 dark:bg-red-500/10 rounded-[1.5rem] p-2 pr-4"
                    >
                      <div className="flex items-center gap-3 flex-1 px-2">
                        <motion.div 
                          animate={{ opacity: [1, 0.4, 1] }} 
                          transition={{ repeat: Infinity, duration: 1 }}
                          className="w-3 h-3 bg-red-500 rounded-full"
                        />
                        <span className="text-red-500 font-bold text-sm tabular-nums">{formatTime(recordingTime)}</span>
                        <div className="flex-1 flex gap-0.5 items-center justify-center overflow-hidden h-8">
                          {[...Array(20)].map((_, i) => (
                            <motion.div
                              key={i}
                              animate={{ height: [8, Math.random() * 20 + 8, 8] }}
                              transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                              className="w-1 bg-red-400/50 rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button onClick={cancelRecording} variant="ghost" size="icon" className="rounded-full w-10 h-10 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"><X className="w-5 h-5" /></Button>
                        <Button onClick={stopRecording} className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg shadow-red-500/30">
                          <Send className="w-4 h-4 ml-0.5" />
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="standard-ui"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2"
                    >
                      <div className="flex-1 flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 rounded-[1.5rem] p-1.5 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                        <div className="flex items-center gap-0.5 px-0.5">
                          <Button variant="ghost" size="icon" className="rounded-full w-8 h-8 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"><Plus className="w-4 h-4" /></Button>
                          <Button onClick={handleSendImage} variant="ghost" size="icon" className="rounded-full w-8 h-8 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"><ImageIcon className="w-4 h-4" /></Button>
                        </div>
                        
                        <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
                          <PopoverTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-full flex-shrink-0 text-slate-400 hover:text-indigo-500 w-8 h-8">
                              <Smile className="w-5 h-5" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent side="top" className="w-full p-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl">
                            <div className="grid grid-cols-4 gap-2">
                              {emojis.map((emoji) => (
                                <button
                                  key={emoji}
                                  onClick={() => handleEmojiClick(emoji)}
                                  className="text-2xl hover:scale-125 transition-transform p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </PopoverContent>
                        </Popover>

                        <input
                          placeholder="Escribe un mensaje..."
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(messageText)}
                          className="flex-1 bg-transparent border-0 focus:ring-0 text-[14px] py-1.5 px-1 dark:text-white outline-none"
                        />

                        <div className="flex items-center gap-1 pr-1">
                          {messageText.trim() ? (
                            <motion.button
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleSendMessage(messageText)}
                              className="w-8 h-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30 transition-colors"
                            >
                              <Send className="w-3.5 h-3.5 ml-0.5" />
                            </motion.button>
                          ) : (
                            <Button 
                              onClick={startRecording} 
                              disabled={isPreparingRecording}
                              variant="ghost" 
                              size="icon" 
                              className="rounded-full w-8 h-8 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 disabled:opacity-50"
                            >
                              {isPreparingRecording ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                                  <Mic className="w-4 h-4 opacity-30" />
                                </motion.div>
                              ) : (
                                <Mic className="w-4 h-4" />
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Calling Overlay */}
              <AnimatePresence>
                {activeCall && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center"
                  >
                    <div className="relative mb-8">
                      <div className="relative">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute -inset-8 bg-indigo-500 rounded-full"
                        />
                        <div className="w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2.5rem] flex items-center justify-center shadow-2xl relative overflow-hidden">
                          <img 
                            src={`https://ui-avatars.com/api/?name=${selectedContact.name}&background=transparent&color=fff&size=200`} 
                            alt={selectedContact.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-slate-900 rounded-full shadow-lg"></div>
                    </div>

                    <h2 className="text-2xl font-black text-white mb-2">{selectedContact.name}</h2>
                    <p className="text-indigo-400 font-bold uppercase tracking-[0.2em] text-[10px] mb-12">
                      {activeCall === 'voice' ? 'Llamada de voz...' : 'Videollamada...'}
                    </p>

                    <div className="flex flex-wrap justify-center gap-6">
                      <Button variant="outline" size="icon" className="w-14 h-14 rounded-full border-white/10 bg-white/5 hover:bg-white/10 text-white">
                        <Mic className="w-6 h-6" />
                      </Button>
                      <Button 
                        onClick={() => setActiveCall(null)}
                        className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-xl shadow-red-500/40"
                      >
                        <PhoneOff className="w-7 h-7" />
                      </Button>
                      <Button variant="outline" size="icon" className="w-14 h-14 rounded-full border-white/10 bg-white/5 hover:bg-white/10 text-white">
                        {activeCall === 'voice' ? <UserPlus className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
}

function AudioBubble({ url, duration, isMe }: { url: string; duration: string; isMe: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
    }
  }, [url]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
        console.error("Playback error:", err);
        toast.error("Error al reproducir el audio. Verifica el formato.");
      });
    }
    setIsPlaying(!isPlaying);
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p);
    }
  };

  const onEnded = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  return (
    <div className="flex items-center gap-3 py-1 min-w-[200px]">
      <audio ref={audioRef} src={url} onTimeUpdate={onTimeUpdate} onEnded={onEnded} />
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={togglePlay}
        className={`rounded-full shadow-md w-10 h-10 ${
          isMe ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-indigo-500 text-white hover:bg-indigo-600'
        }`}
      >
        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
      </Button>
      <div className="flex-1 flex flex-col gap-1.5">
        <div className="relative h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className={`absolute inset-y-0 left-0 ${isMe ? 'bg-white' : 'bg-indigo-500'} rounded-full`}
          />
          <div className="absolute inset-0 flex items-center justify-around px-1 opacity-40">
            {[...Array(15)].map((_, i) => (
              <div key={i} className={`w-0.5 h-full ${isMe ? 'bg-white' : 'bg-slate-400'} rounded-full`} />
            ))}
          </div>
        </div>
        <div className="flex justify-between items-center px-0.5">
          <span className={`text-[9px] font-bold uppercase tracking-wider ${isMe ? 'text-white/70' : 'text-slate-400'}`}>Audio</span>
          <span className={`text-[9px] font-bold tabular-nums ${isMe ? 'text-white/70' : 'text-indigo-500'}`}>{duration}</span>
        </div>
      </div>
    </div>
  );
}
