import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, User, X } from 'lucide-react';

interface ProfilePopoverProps {
  open: boolean;
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
  } | null;
  isGoogleLoading: boolean;
  onClose: () => void;
  onShowBookings: () => void;
  onLogout: () => void;
  onGoogleLogin: () => void;
}

export default function ProfilePopover({
  open,
  loggedClient,
  isGoogleLoading,
  onClose,
  onShowBookings,
  onLogout,
  onGoogleLogin
}: ProfilePopoverProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 bg-black/60 md:bg-transparent backdrop-blur-[2px] md:backdrop-blur-none z-50 cursor-default" onClick={onClose} />
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 md:translate-x-0 md:translate-y-0 md:absolute md:top-auto md:left-auto md:right-0 md:mt-3 w-[calc(100vw-32px)] max-w-[350px] md:w-80 glass-panel-premium rounded-xl shadow-2xl p-5 md:p-6 z-55 text-left max-h-[85vh] md:max-h-none overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 text-muted-foreground hover:text-primary transition cursor-pointer p-1 z-10"
              title="Fechar menu"
            >
              <X className="w-4 h-4" />
            </button>

            {loggedClient ? (
              <div className="space-y-4 text-center">
                <div className="flex items-center gap-3 border-b border-border pb-3.5">
                  <div className="w-12 h-12 rounded-full border border-primary overflow-hidden bg-background shrink-0 shadow-md">
                    {loggedClient.foto_url ? (
                      <img src={loggedClient.foto_url} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary font-bold uppercase text-sm bg-card">
                        {loggedClient.nome.charAt(0) || 'U'}
                      </div>
                    )}
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-sm text-foreground">{loggedClient.nome}</h4>
                    <p className="text-xs text-muted-foreground">{loggedClient.email}</p>
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={onShowBookings}
                    className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-sans text-xs uppercase tracking-widest font-bold py-3 rounded-lg text-center transition-all duration-300 cursor-pointer shadow-md text-gold-glow"
                  >
                    Ver Meus Agendamentos
                  </button>
                </div>

                <div className="pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full bg-background border border-border hover:border-red-400/40 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 text-xs uppercase tracking-widest font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sair da conta
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center mx-auto text-muted-foreground">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">Área do Cliente</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-[210px] mx-auto">
                    Conecte sua conta do Google para agendar sessões e consultar seus horários.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isGoogleLoading}
                  onClick={onGoogleLogin}
                  className="w-full py-2.5 bg-background hover:bg-accent border border-border hover:border-primary/40 text-foreground disabled:opacity-50 text-xs font-bold uppercase tracking-widest rounded-lg transition duration-150 cursor-pointer flex items-center justify-center gap-2 shadow-md"
                >
                  {isGoogleLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      Autenticando...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                      </svg>
                      Logar com o Google
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
