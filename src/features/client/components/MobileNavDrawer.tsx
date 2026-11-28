import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Crown, LogOut, Settings, User, X } from 'lucide-react';
import Logo from '../../../components/Logo.tsx';

export type ClientTab = 'painel' | 'agendar' | 'assinatura' | 'agendamentos' | 'perfil';

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
    observacoes?: string;
  };
  subscription: any;
  activeTab: ClientTab;
  onSelectTab: (tab: ClientTab) => void;
  onLogout: () => void;
}

export default function MobileNavDrawer({
  open,
  onClose,
  loggedClient,
  subscription,
  activeTab,
  onSelectTab,
  onLogout
}: MobileNavDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 bottom-0 left-0 w-[290px] max-w-[85vw] bg-card border-r border-border shadow-2xl p-5 z-50 lg:hidden flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border/80 pb-4">
                <Logo className="h-12 w-auto object-contain" />
                <button 
                  onClick={onClose} 
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3 p-3 bg-card/60 border border-border/80 rounded-xl">
                <div className="relative w-10 h-10 shrink-0">
                  <div className="w-10 h-10 rounded-full border border-primary/60 overflow-hidden bg-background">
                    {loggedClient.foto_url ? (
                      <img src={loggedClient.foto_url} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary font-bold uppercase text-sm">
                        {loggedClient.nome.charAt(0)}
                      </div>
                    )}
                  </div>
                  {subscription?.status === 'ativo' && (
                    <div className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-blue-600 to-sky-500 text-white p-0.5 rounded-full shadow-md border border-background flex items-center justify-center">
                      <Crown className="w-3 h-3 fill-sky-200 text-sky-100" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs text-foreground truncate">{loggedClient.nome}</h4>
                  <p className="text-[10px] text-muted-foreground truncate">{loggedClient.email}</p>
                </div>
              </div>

              <nav className="space-y-2">
                <button 
                  onClick={() => { onSelectTab('painel'); onClose(); }} 
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition uppercase tracking-wider cursor-pointer ${activeTab === 'painel' ? 'bg-primary text-primary-foreground shadow-md font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                >
                  <User className="w-4 h-4" /> Meu Painel
                </button>
                <button 
                  onClick={() => { onSelectTab('agendar'); onClose(); }} 
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition uppercase tracking-wider cursor-pointer ${activeTab === 'agendar' ? 'bg-primary text-primary-foreground shadow-md font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                >
                  <Calendar className="w-4 h-4" /> Novo Agendamento
                </button>
                <button 
                  onClick={() => { onSelectTab('assinatura'); onClose(); }} 
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition uppercase tracking-wider cursor-pointer ${activeTab === 'assinatura' ? 'bg-primary text-primary-foreground shadow-md font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                >
                  <Crown className="w-4 h-4 text-amber-500" /> Meu Plano VIP
                </button>
                <button 
                  onClick={() => { onSelectTab('agendamentos'); onClose(); }} 
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition uppercase tracking-wider cursor-pointer ${activeTab === 'agendamentos' ? 'bg-primary text-primary-foreground shadow-md font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                >
                  <Clock className="w-4 h-4" /> Meus Agendamentos
                </button>
                <button 
                  onClick={() => { onSelectTab('perfil'); onClose(); }} 
                  className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition uppercase tracking-wider cursor-pointer ${activeTab === 'perfil' ? 'bg-primary text-primary-foreground shadow-md font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                >
                  <Settings className="w-4 h-4" /> Meus Dados
                </button>
              </nav>
            </div>

            <div className="pt-4 border-t border-border/80 space-y-3">
              <button 
                onClick={() => { onClose(); onLogout(); }} 
                className="w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-500/10 border border-red-500/20 transition flex items-center gap-2.5 uppercase tracking-wider cursor-pointer font-bold"
              >
                <LogOut className="w-4 h-4" /> Sair da Conta
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
