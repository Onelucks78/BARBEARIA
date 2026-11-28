import React from 'react';
import { Calendar, Clock, Crown, LogOut, Settings, Sparkles, User } from 'lucide-react';
import Logo from '../../../components/Logo.tsx';
import { ThemeToggle } from '../../../components/ThemeToggle.tsx';
import { ClientTab } from './MobileNavDrawer.tsx';

interface ClientSidebarProps {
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
  planoDisplayName: string;
  clientPlanStats: { percent: number; remainingDays: number; cycleEnd: string } | null;
}

export default function ClientSidebar({
  loggedClient,
  subscription,
  activeTab,
  onSelectTab,
  onLogout,
  planoDisplayName,
  clientPlanStats
}: ClientSidebarProps) {
  return (
    <aside className="hidden lg:flex w-56 xl:w-64 bg-card border-r border-border flex-col justify-between shrink-0 p-4 xl:p-6 space-y-6 select-none">
      <div>
        {/* Logo */}
        <div className="flex items-center justify-between gap-3 mb-8">
          <Logo className="h-16 xl:h-20 w-auto object-contain shrink-0" />
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 p-3 bg-card/40 border border-border rounded-xl mb-6">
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
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-xs text-foreground truncate">{loggedClient.nome}</h4>
              {subscription?.status === 'ativo' && (
                <Crown className="w-3.5 h-3.5 text-blue-500 fill-blue-500/20 shrink-0" />
              )}
            </div>
            <p className="text-[10px] text-muted-foreground truncate">{loggedClient.email}</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          <button onClick={() => onSelectTab('painel')} className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${activeTab === 'painel' ? 'bg-primary text-primary-foreground shadow-lg font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}>
            <User className="w-4 h-4" /> Meu Painel
          </button>
          <button onClick={() => onSelectTab('agendar')} className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${activeTab === 'agendar' ? 'bg-primary text-primary-foreground shadow-lg font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}>
            <Calendar className="w-4 h-4" /> Novo Agendamento
          </button>
          <button onClick={() => onSelectTab('assinatura')} className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${activeTab === 'assinatura' ? 'bg-primary text-primary-foreground shadow-lg font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}>
            <Crown className="w-4 h-4" /> Meu Plano
          </button>
          <button onClick={() => onSelectTab('agendamentos')} className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${activeTab === 'agendamentos' ? 'bg-primary text-primary-foreground shadow-lg font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}>
            <Clock className="w-4 h-4" /> Meus Agendamentos
          </button>
          <button onClick={() => onSelectTab('perfil')} className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${activeTab === 'perfil' ? 'bg-primary text-primary-foreground shadow-lg font-black' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}>
            <Settings className="w-4 h-4" /> Meus Dados
          </button>
        </nav>
      </div>

      {/* Plan Info Widget na Sidebar do Cliente */}
      <div className="pt-4 border-t border-border space-y-3">
        <div 
          onClick={() => onSelectTab('assinatura')}
          className="p-3 bg-card/60 border border-border/70 hover:border-primary/40 rounded-xl transition-all duration-200 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs uppercase tracking-wider font-bold text-primary flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-primary" /> {subscription?.status === 'ativo' ? `Plano ${planoDisplayName}` : 'Sem Plano VIP'}
            </span>
            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${subscription?.status === 'ativo' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30' : 'bg-muted text-muted-foreground'}`}>
              {subscription?.status === 'ativo' ? 'Ativo' : 'Comum'}
            </span>
          </div>
          
          {subscription?.status === 'ativo' && clientPlanStats ? (
            <>
              <div className="w-full bg-background h-1.5 rounded-full overflow-hidden my-2 border border-border/40">
                <div 
                  className="bg-gradient-to-r from-primary/60 via-primary to-primary h-full rounded-full transition-all duration-500"
                  style={{ width: `${clientPlanStats.percent}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-muted-foreground font-medium">
                <span>Renovação: {clientPlanStats.cycleEnd}</span>
                <span className="text-primary font-bold">{clientPlanStats.remainingDays}d restantes</span>
              </div>
            </>
          ) : (
            <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
              Clique para ver os benefícios dos planos mensais ilimitados.
            </p>
          )}
        </div>

        <button onClick={onLogout} className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-red-600 dark:text-red-400 hover:bg-red-100 dark:bg-red-950/15 border border-border hover:border-red-200 dark:border-red-900/30 transition duration-150 flex items-center gap-2.5 uppercase tracking-wider cursor-pointer font-bold">
          <LogOut className="w-4 h-4" /> Sair da Conta
        </button>
      </div>
    </aside>
  );
}
