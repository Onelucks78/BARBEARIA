import React, { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Sidebar, Header } from '../../components/Layout.tsx';
import { supabase, isSupabaseConfigured } from '../../lib/supabase.ts';
import {
  getPlanProgress,
  listarAssinantesVIP,
  agruparAssinantesPorPlano,
  assinantesForaDosPlanos
} from './plans.ts';
import { adminApi, ehProfissionalId } from './api.ts';
import type { AdminTab } from './adminTypes.ts';
import type { Agendamento, Profissional } from '../../types.ts';

import { useDashboardData } from './hooks/useDashboardData.ts';
import { useAgendaData } from './hooks/useAgendaData.ts';
import { useCatalogData } from './hooks/useCatalogData.ts';
import { useClientesData } from './hooks/useClientesData.ts';
import { useFinanceiroData } from './hooks/useFinanceiroData.ts';
import { useConfiguracoesData } from './hooks/useConfiguracoesData.ts';

import MobileNavDrawer from './components/MobileNavDrawer.tsx';
import FinanceLaunchModal from './components/FinanceLaunchModal.tsx';
import EditFinanceModal from './components/EditFinanceModal.tsx';
import CategoriesModal from './components/CategoriesModal.tsx';
import PlanModal from './components/PlanModal.tsx';
import AgendaDetalheModal from './components/AgendaDetalheModal.tsx';
import ManualBookingModal from './components/ManualBookingModal.tsx';

import DashboardTab from './tabs/DashboardTab.tsx';
import AgendaTab from './tabs/AgendaTab.tsx';
import EquipeTab from './tabs/EquipeTab.tsx';
import ServicosTab from './tabs/ServicosTab.tsx';
import PlanosTab from './tabs/PlanosTab.tsx';
import ProdutosTab from './tabs/ProdutosTab.tsx';
import ClientesTab from './tabs/ClientesTab.tsx';
import FinanceiroTab from './tabs/FinanceiroTab.tsx';
import ConfiguracoesTab from './tabs/ConfiguracoesTab.tsx';

interface AdminLayoutProps {
  session: Session;
  onLogout: () => void;
}

/**
 * Shell do painel: sessão, navegação lateral, troca de aba, toasts e os modais
 * globais. Cada aba recebe os dados e handlers do hook do seu domínio.
 */
export default function AdminLayout({ session, onLogout }: AdminLayoutProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('agenda');
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  // '' = todos os barbeiros. Vale para agenda, financeiro e dashboard.
  const [filtroProfissional, setFiltroProfissional] = useState<string>('');
  // Valor efetivo entregue às abas/hooks: 'casa' só tem significado no
  // Financeiro; fora dele o único filtro aceito é UUID de barbeiro (ou '').
  const filtroDaAba = activeTab === 'financeiro' || ehProfissionalId(filtroProfissional) ? filtroProfissional : '';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // UI action states (Modals or quick add forms toggles)
  const [isManualBookingModalOpen, setIsManualBookingModalOpen] = useState(false);
  const [slotInicial, setSlotInicial] = useState<{ data: string; horario: string } | undefined>(undefined);
  const [agendamentoDetalhe, setAgendamentoDetalhe] = useState<Agendamento | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);

  // Sync Load Data Helpers
  // authedFetch injeta automaticamente o header Authorization com JWT do Supabase.
  const fetchProfissionais = useCallback(() => {
    adminApi.profissionais()
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setProfissionais(data))
      .catch(err => console.error('Profissionais:', err));
  }, []);

  const dashboard = useDashboardData({ filtroProfissional: filtroDaAba });
  const { dashboardStats, dashboardPeriod, setDashboardPeriod, fetchDashboard } = dashboard;
  const { dashboardCurrentPage, setDashboardCurrentPage, dashboardCardFilter, setDashboardCardFilter } = dashboard;

  // Clientes primeiro: o vínculo de cliente em um agendamento usa esta lista.
  const clientes = useClientesData({ setSuccessMsg, setErrorMsg, setSubmitting });
  const { clientes: listaClientes, fetchClientes, clientForm } = clientes;

  const agenda = useAgendaData({
    filtroProfissional: filtroDaAba,
    clientes: listaClientes,
    setSuccessMsg,
    setErrorMsg,
    setAgendamentoDetalhe
  });
  const { agendamentos, fetchAgendamentos, handleUpdateBookingStatus, handleDeleteBooking } = agenda;

  const catalogo = useCatalogData({ setSuccessMsg, setErrorMsg, setSubmitting });
  const { servicos, produtos, fetchServicos, fetchProdutos, serviceForm, productForm } = catalogo;

  const financeiro = useFinanceiroData({
    filtroProfissional,
    setSuccessMsg,
    setErrorMsg,
    setSubmitting,
    fetchDashboard
  });
  const { financeiro: lancamentos, categoriasFinanceiras, fetchFinanceiro, fetchCategorias } = financeiro;
  const { financeiroForm, categoryForm } = financeiro;
  const { handleEditFinanceClick, handleDeleteFinance } = financeiroForm;

  const configuracoes = useConfiguracoesData({ setSuccessMsg, setErrorMsg, setSubmitting });
  const { configuracoes: dadosConfiguracoes, fetchConfiguracoes, configForm } = configuracoes;

  const planStats = getPlanProgress();
  const assinantesVIP = listarAssinantesVIP(listaClientes);
  const assinantesPorPlano = agruparAssinantesPorPlano(assinantesVIP);
  const assinantesOutrosPlanos = assinantesForaDosPlanos(assinantesVIP);

  // O filtro é compartilhado entre Agenda, Balanço e Financeiro. 'casa' só
  // existe no Financeiro; ao trocar para outra aba ele é normalizado para ''
  // (Todos). UUIDs e '' atravessam as abas sem reset desnecessário.
  useEffect(() => {
    setFiltroProfissional((prev) => {
      if (!prev || activeTab === 'financeiro') return prev;
      return ehProfissionalId(prev) ? prev : '';
    });
  }, [activeTab]);

  // Run on load or on tab change
  useEffect(() => {
    setErrorMsg('');
    setSuccessMsg('');
    setDashboardCardFilter(null);

    if (activeTab === 'dashboard') {
      fetchDashboard();
    } else if (activeTab === 'agenda') {
      fetchAgendamentos();
      fetchClientes();
      // O modal de agendamento manual precisa da lista de serviços. Sem isso ela
      // só era carregada se o admin passasse antes pela aba "Serviços".
      fetchServicos();
    } else if (activeTab === 'equipe') {
      fetchProfissionais();
    } else if (activeTab === 'servicos') {
      fetchServicos();
    } else if (activeTab === 'produtos') {
      fetchProdutos();
    } else if (activeTab === 'planos') {
      fetchClientes();
    } else if (activeTab === 'clientes') {
      fetchClientes();
    } else if (activeTab === 'financeiro') {
      fetchFinanceiro();
      fetchCategorias();
      fetchProdutos(); // to link item sale
    } else if (activeTab === 'configuracoes') {
      fetchConfiguracoes();
    }
  }, [activeTab, dashboardPeriod, filtroDaAba]);

  useEffect(() => {
    fetchProfissionais();
  }, []);

  // ---------- REAL-TIME & AUTO-POLLING AGENDAMENTOS ----------
  // 1. Supabase Realtime Channel: escuta alterações na tabela agendamentos em tempo real
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('realtime-admin-agendamentos')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'agendamentos' },
        () => {
          fetchAgendamentos();
          if (activeTab === 'dashboard') fetchDashboard();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeTab, filtroDaAba, dashboardPeriod]);

  // 2. Intervalo de atualização (5s) + ouvinte de eventos de novos agendamentos
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === 'agenda' || activeTab === 'dashboard') {
        fetchAgendamentos();
        if (activeTab === 'dashboard') fetchDashboard();
      }
    }, 5000);

    const handleBookingCreated = () => {
      fetchAgendamentos();
      fetchDashboard();
    };
    window.addEventListener('agendamento-criado', handleBookingCreated);

    return () => {
      clearInterval(interval);
      window.removeEventListener('agendamento-criado', handleBookingCreated);
    };
  }, [activeTab, filtroDaAba, dashboardPeriod]);

  // Toast auto-dismissal
  useEffect(() => {
    if (successMsg || errorMsg) {
      const t = setTimeout(() => {
        setSuccessMsg('');
        setErrorMsg('');
      }, 5000);
      return () => clearTimeout(t);
    }
  }, [successMsg, errorMsg]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground flex flex-col lg:flex-row font-sans">
      {/* Persistent Toast alerts */}
      {(successMsg || errorMsg) && (
        <div className="fixed top-6 right-6 z-50 max-w-sm space-y-2 animate-fade-in">
          {successMsg && (
            <div className="glass-panel-nested border-l-4 border-primary border-t border-b border-r border-card text-foreground p-4 rounded-sm shadow-2xl text-xs font-semibold">
              ✓ {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="glass-panel-nested border-l-4 border-red-500 border-t border-b border-r border-card text-red-600 dark:text-red-400 p-4 rounded-sm shadow-2xl text-xs leading-relaxed">
              ⚠️ {errorMsg}
            </div>
          )}
        </div>
      )}

      {/* Off-canvas Custom Sidebar Overlay/Drawer for Mobile Viewport */}
      <MobileNavDrawer
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setIsPlanModalOpen={setIsPlanModalOpen}
        planStats={planStats}
        onLogout={onLogout}
      />

      {/* Left Sidebar Layout */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={onLogout}
        setIsPlanModalOpen={setIsPlanModalOpen}
        planStats={planStats}
      />

      {/* Main Workspace Area (Right side) */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden bg-background">
        {/* Sleek Horizontal Header inside Content Workspace */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          onOpenFinanceModal={() => {
            financeiroForm.setShowFinanceForm(true);
            setTimeout(() => {
              const el = document.getElementById('finance-valor') as HTMLInputElement;
              if (el) el.focus();
            }, 100);
          }}
        />

        {/* Global Modal Popup de Lançamento Financeiro Rápido (Abre em qualquer aba) */}
        <FinanceLaunchModal
          showFinanceForm={financeiroForm.showFinanceForm}
          setShowFinanceForm={financeiroForm.setShowFinanceForm}
          newLaunch={financeiroForm.newLaunch}
          setNewLaunch={financeiroForm.setNewLaunch}
          categoriasFinanceiras={categoriasFinanceiras}
          profissionais={profissionais}
          submitting={submitting}
          handleSaveFinanceLaunch={financeiroForm.handleSaveFinanceLaunch}
        />

        {/* Content Panel (Expanded area) */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">

          {/* TAB 1: DASHBOARD FINANCIALS */}
          {activeTab === 'dashboard' && (
            <DashboardTab
              dashboardStats={dashboardStats}
              profissionais={profissionais}
              filtroProfissional={filtroDaAba}
              setFiltroProfissional={setFiltroProfissional}
              dashboardPeriod={dashboardPeriod}
              setDashboardPeriod={setDashboardPeriod}
              dashboardCurrentPage={dashboardCurrentPage}
              setDashboardCurrentPage={setDashboardCurrentPage}
              dashboardCardFilter={dashboardCardFilter}
              setDashboardCardFilter={setDashboardCardFilter}
              handleEditFinanceClick={handleEditFinanceClick}
              handleDeleteFinance={handleDeleteFinance}
            />
          )}


          {/* TAB 2: DAILY AGENDA & CHOOSE STATUS */}
          {activeTab === 'agenda' && (
            <AgendaTab
              agendamentos={agendamentos}
              profissionais={profissionais}
              servicos={servicos}
              filtroProfissional={filtroDaAba}
              setFiltroProfissional={setFiltroProfissional}
              setSlotInicial={setSlotInicial}
              setIsManualBookingModalOpen={setIsManualBookingModalOpen}
              setAgendamentoDetalhe={setAgendamentoDetalhe}
            />
          )}


          {/* TAB 3: SERVICES CRUD */}
          {activeTab === 'equipe' && (
            <EquipeTab profissionais={profissionais} onChanged={fetchProfissionais} />
          )}

          {activeTab === 'servicos' && (
            <ServicosTab servicos={servicos} submitting={submitting} serviceForm={serviceForm} />
          )}


          {/* TAB 3b: PLANOS (assinantes distribuídos entre os 3 tiers: Essential/Premium/Exclusive) */}
          {activeTab === 'planos' && (
            <PlanosTab
              assinantesVIP={assinantesVIP}
              assinantesPorPlano={assinantesPorPlano}
              assinantesOutrosPlanos={assinantesOutrosPlanos}
            />
          )}

          {/* TAB 4: PRODUCTS CRUD */}
          {activeTab === 'produtos' && (
            <ProdutosTab produtos={produtos} submitting={submitting} productForm={productForm} />
          )}


          {/* TAB 5: CLIENTS CRUD */}
          {activeTab === 'clientes' && (
            <ClientesTab
              clientes={listaClientes}
              submitting={submitting}
              clientForm={clientForm}
              assinantesVIP={assinantesVIP}
              linkPagamento={clientes.linkPagamento}
              gerandoLink={clientes.gerandoLink}
              setSuccessMsg={setSuccessMsg}
            />
          )}


          {/* TAB 6: FINANCE CRUD & HISTORY */}
          {activeTab === 'financeiro' && (
            <FinanceiroTab
              financeiro={lancamentos}
              categoriasFinanceiras={categoriasFinanceiras}
              profissionais={profissionais}
              filtroProfissional={filtroProfissional}
              setFiltroProfissional={setFiltroProfissional}
              financeiroForm={financeiroForm}
            />
          )}


          {/* TAB 7: CONFIGS - SHIFTS AND BLOCKS */}
          {activeTab === 'configuracoes' && (
            <ConfiguracoesTab
              configuracoes={dadosConfiguracoes}
              profissionais={profissionais}
              submitting={submitting}
              configForm={configForm}
            />
          )}

        </main>
      </div>

      {/* Modal for Editing Financial Transaction */}
      <EditFinanceModal
        editingFinanceId={financeiroForm.editingFinanceId}
        setEditingFinanceId={financeiroForm.setEditingFinanceId}
        handleSaveEditFinance={financeiroForm.handleSaveEditFinance}
        editFinanceForm={financeiroForm.editFinanceForm}
        setEditFinanceForm={financeiroForm.setEditFinanceForm}
        categoriasFinanceiras={categoriasFinanceiras}
        submitting={submitting}
      />

      {/* Pop-up Modal for Financial Categories Management */}
      <CategoriesModal
        categoryForm={categoryForm}
        categoriasFinanceiras={categoriasFinanceiras}
        submitting={submitting}
      />

      {/* Subscription Plan Modal */}
      <PlanModal
        isPlanModalOpen={isPlanModalOpen}
        setIsPlanModalOpen={setIsPlanModalOpen}
        planStats={planStats}
      />

      <AgendaDetalheModal
        agendamento={agendamentoDetalhe}
        profissionais={profissionais}
        servicos={servicos}
        onClose={() => setAgendamentoDetalhe(null)}
        onConcluir={(id) => handleUpdateBookingStatus(id, 'concluido')}
        onCancelar={handleDeleteBooking}
      />

      <ManualBookingModal
        isOpen={isManualBookingModalOpen}
        onClose={() => setIsManualBookingModalOpen(false)}
        profissionais={profissionais}
        services={servicos}
        clientes={listaClientes}
        defaultProfissionalId={filtroDaAba}
        slotInicial={slotInicial}
        onBookingSuccess={() => {
          fetchAgendamentos();
          if (activeTab === 'dashboard') fetchDashboard();
        }}
      />
    </div>
  );
}
