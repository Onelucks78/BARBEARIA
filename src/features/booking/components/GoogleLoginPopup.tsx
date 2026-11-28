import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone } from 'lucide-react';

interface GoogleLoginPopupProps {
  open: boolean;
  isGoogleLoading: boolean;
  onClose: () => void;
  onGoogleLogin: () => void;
  onOpenTelefoneAuth: () => void;
  onContinueWithoutLogin: () => void;
}

export default function GoogleLoginPopup({
  open,
  isGoogleLoading,
  onClose,
  onGoogleLogin,
  onOpenTelefoneAuth,
  onContinueWithoutLogin
}: GoogleLoginPopupProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative bg-card border border-border rounded-sm w-full max-w-sm p-6 text-center space-y-5 shadow-2xl overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center mx-auto text-slate-700">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-lg font-semibold text-slate-900 ">Salvar seu Agendamento</h4>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                Para confirmar seu horário e salvar na sua conta, faça login rápido com o Google de forma simples e segura.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={onGoogleLogin}
                className="w-full py-3 bg-slate-100 hover:bg-accent border border-slate-200 text-slate-900 text-xs font-bold uppercase tracking-widest rounded-sm transition cursor-pointer flex items-center justify-center gap-2 relative shadow-md"
              >
                {isGoogleLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin shrink-0"></div>
                    Autenticando...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                    </svg>
                    Entrar com o Google
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenTelefoneAuth}
                className="w-full py-3 bg-transparent border border-slate-200 hover:border-primary/40 text-slate-900 text-xs font-bold uppercase tracking-widest rounded-sm transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 shrink-0 text-primary" />
                Entrar com telefone
              </button>

              <button
                type="button"
                disabled={isGoogleLoading}
                onClick={onContinueWithoutLogin}
                className="w-full py-2.5 text-xs uppercase font-bold tracking-wider text-muted-foreground hover:text-muted-foreground transition cursor-pointer"
              >
                Continuar sem login
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
