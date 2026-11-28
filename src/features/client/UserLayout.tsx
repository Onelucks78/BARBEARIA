import React, { useState } from 'react';
import { Servico, Produto } from '../../types.ts';
import { WhatsAppFloatButton } from '../../components/WhatsAppFloatButton.tsx';
import ClientHeader from './components/ClientHeader.tsx';
import MobileNavDrawer, { ClientTab } from './components/MobileNavDrawer.tsx';
import ClientSidebar from './components/ClientSidebar.tsx';
import PainelTab from './tabs/PainelTab.tsx';
import PlanoTab from './tabs/PlanoTab.tsx';
import AgendarTab from './tabs/AgendarTab.tsx';
import AgendamentosTab from './tabs/AgendamentosTab.tsx';
import PerfilTab from './tabs/PerfilTab.tsx';
import { useClientSubscription } from './hooks/useClientSubscription.ts';
import { useClientBookings } from './hooks/useClientBookings.ts';
import { useClientProfileForm } from './hooks/useClientProfileForm.ts';

interface UserLayoutProps {
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
    observacoes?: string;
  };
  onLogout: () => void;
  onProfileUpdate: (client: any) => void;
  services: Servico[];
  products: Produto[];
}

export default function UserLayout({ 
  loggedClient, 
  onLogout, 
  onProfileUpdate, 
  services, 
  products 
}: UserLayoutProps) {
  const [activeTab, setActiveTab] = useState<ClientTab>('painel');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const subscriptionState = useClientSubscription({ loggedClient, onProfileUpdate, activeTab });
  const { clientBookings, loadingBookings, fetchBookings, handleCancelBooking } = useClientBookings(loggedClient);
  const profileForm = useClientProfileForm({ loggedClient, onProfileUpdate });

  // Active Products & Services
  const activeProducts = Array.isArray(products) ? products.filter(p => p.ativo) : [];

  // Avisos do fluxo de cobrança (checkout / cancelamento) — usados nas duas visões da aba "Meu Plano"
  const billing = {
    checkoutError: subscriptionState.checkoutError,
    showPortalShortcut: subscriptionState.showPortalShortcut,
    isOpeningPortal: subscriptionState.isOpeningPortal,
    onOpenPortal: subscriptionState.handleOpenStripePortal,
    cancelError: subscriptionState.cancelError,
    cancelNotice: subscriptionState.cancelNotice
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row font-sans">
      <WhatsAppFloatButton />

      <ClientHeader
        loggedClient={loggedClient}
        mobileNavOpen={mobileNavOpen}
        onToggleMobileNav={() => setMobileNavOpen(!mobileNavOpen)}
      />

      <MobileNavDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        loggedClient={loggedClient}
        subscription={subscriptionState.subscription}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={onLogout}
      />

      <ClientSidebar
        loggedClient={loggedClient}
        subscription={subscriptionState.subscription}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={onLogout}
        planoDisplayName={subscriptionState.planoDisplayName}
        clientPlanStats={subscriptionState.clientPlanStats}
      />

      {/* Main Content Body Area (CORPO DA ABA CLIENTES MELHORADO) */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-y-auto max-h-screen space-y-8">
        {activeTab === 'painel' && (
          <PainelTab
            loggedClient={loggedClient}
            subscription={subscriptionState.subscription}
            currentPlano={subscriptionState.currentPlano}
            planoDisplayName={subscriptionState.planoDisplayName}
            clientBookings={clientBookings}
            activeProducts={activeProducts}
            billing={billing}
            onSelectTab={setActiveTab}
            onStartCheckout={subscriptionState.handleStartStripeCheckout}
            redirectingPlan={subscriptionState.redirectingPlan}
          />
        )}

        {activeTab === 'assinatura' && (
          <PlanoTab
            subscription={subscriptionState.subscription}
            currentPlano={subscriptionState.currentPlano}
            planoDisplayName={subscriptionState.planoDisplayName}
            hasPendencia={subscriptionState.hasPendencia}
            billing={billing}
            isOpeningPortal={subscriptionState.isOpeningPortal}
            isCancelling={subscriptionState.isCancelling}
            cancelNotice={subscriptionState.cancelNotice}
            onOpenPortal={subscriptionState.handleOpenStripePortal}
            onCancelSubscription={subscriptionState.handleCancelSubscription}
            onStartCheckout={subscriptionState.handleStartStripeCheckout}
            redirectingPlan={subscriptionState.redirectingPlan}
          />
        )}

        {activeTab === 'agendar' && (
          <AgendarTab
            services={services}
            loggedClient={loggedClient}
            onProfileUpdate={onProfileUpdate}
            onBookingSuccess={() => {
              fetchBookings();
              setActiveTab('agendamentos');
            }}
          />
        )}

        {activeTab === 'agendamentos' && (
          <AgendamentosTab
            loadingBookings={loadingBookings}
            clientBookings={clientBookings}
            onCancelBooking={handleCancelBooking}
            onSelectTab={setActiveTab}
          />
        )}

        {activeTab === 'perfil' && (
          <PerfilTab
            profileName={profileForm.profileName}
            onProfileNameChange={profileForm.setProfileName}
            profilePhone={profileForm.profilePhone}
            onProfilePhoneChange={profileForm.setProfilePhone}
            profileSaveSuccess={profileForm.profileSaveSuccess}
            profileError={profileForm.profileError}
            onSubmit={profileForm.handleUpdateProfile}
          />
        )}
      </main>
    </div>
  );
}
