import { motion, AnimatePresence } from 'motion/react';
import { Calendar, TrendingUp, Users, Scissors, ShoppingBag, CreditCard, Sliders, X, Sparkles, LogOut, Repeat } from 'lucide-react';
import Logo from '@/components/Logo.tsx';
import type { AdminTab, PlanStats } from '../adminTypes.ts';

interface MobileNavDrawerProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  setIsPlanModalOpen: (open: boolean) => void;
  planStats: PlanStats;
  onLogout: () => void;
}

export default function MobileNavDrawer({
  activeTab,
  setActiveTab,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  setIsPlanModalOpen,
  planStats,
  onLogout
}: MobileNavDrawerProps) {
  return (
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Dark blur glass backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Sliding Sidebar Sheet */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-72 max-w-[85vw] bg-card border-r border-border h-full flex flex-col justify-between p-6 z-10 shadow-2xl select-none text-foreground"
            >
              {/* Drawer Top Branding & Nav */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Logo className="h-16 w-auto max-w-[180px] object-contain shrink-0" />

                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 text-muted-foreground hover:text-foreground border border-border hover:bg-accent rounded-sm transition cursor-pointer"
                    aria-label="Fechar menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>



                <nav className="space-y-1.5 pt-2">
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] px-3 mb-2 block">Menu do Negócio</div>
                  
                  <button
                    onClick={() => { setActiveTab('agenda'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'agenda' 
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <Calendar className="w-4 h-4" /> Agenda & Status
                  </button>

                  <button
                    onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'dashboard' 
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" /> Balanço Financeiro
                  </button>

                  <button
                    onClick={() => { setActiveTab('equipe'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'equipe'
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <Users className="w-4 h-4" /> Equipe
                  </button>

                  <button
                    onClick={() => { setActiveTab('servicos'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'servicos' 
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <Scissors className="w-4 h-4" /> Serviços CRUD
                  </button>

                  <button
                    onClick={() => { setActiveTab('produtos'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'produtos' 
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" /> Produtos CRUD
                  </button>

                  <button
                    onClick={() => { setActiveTab('planos'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'planos'
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <Repeat className="w-4 h-4" /> Configurar Planos
                  </button>

                  <button
                    onClick={() => { setActiveTab('clientes'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'clientes' 
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <Users className="w-4 h-4" /> Fichas de Clientes
                  </button>

                  <button
                    onClick={() => { setActiveTab('financeiro'); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                      activeTab === 'financeiro' 
                        ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" /> Fluxo de Caixa
                  </button>

                  <div className="border-t border-border my-4 pt-4">
                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] px-3 mb-2 block">Administração Geral</div>
                    <button
                      onClick={() => { setActiveTab('configuracoes'); setIsMobileMenuOpen(false); }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-sm text-xs font-semibold flex items-center gap-2.5 transition uppercase tracking-wider cursor-pointer ${
                        activeTab === 'configuracoes' 
                          ? 'bg-primary text-primary-foreground shadow-lg font-bold' 
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      }`}
                    >
                      <Sliders className="w-4 h-4" /> Escala e Bloqueios
                    </button>
                  </div>
                </nav>
              </div>

              {/* Bottom Sidebar Action */}
              <div className="p-4 border-t border-border bg-background/50 rounded-sm flex flex-col gap-3">
                {/* Plan Info Widget */}
                <div 
                  onClick={() => { setIsPlanModalOpen(true); setIsMobileMenuOpen(false); }}
                  className="p-3 bg-card border border-border/60 hover:border-primary/40 rounded-sm transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs uppercase tracking-wider font-bold text-primary flex items-center gap-1">
                      <Sparkles className="w-3 h-3 animate-pulse text-primary" /> Plano 30 Dias
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground group-hover:text-muted-foreground transition-colors">
                      {planStats.elapsedDays}/{planStats.totalDays} dias
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-card h-1.5 rounded-full overflow-hidden mb-1.5">
                    <div 
                      className="bg-gradient-to-r from-primary/60 to-primary h-full rounded-full transition-all duration-500"
                      style={{ width: `${planStats.percent}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>Uso: {planStats.percent}%</span>
                    <span>Até: {planStats.cycleEnd.substring(0, 5)}</span>
                  </div>
                </div>

                <button
                  onClick={() => { onLogout(); setIsMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 rounded-sm text-xs font-semibold hover:text-primary text-muted-foreground hover:bg-accent/60 transition duration-150 flex items-center gap-2.5 uppercase tracking-wider cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-muted-foreground" /> Sair do Painel
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
  );
}
