import React from 'react';
import { Servico, Produto } from '../../types.ts';
import { signInWithGoogle } from '../../lib/useAdminSession.ts';
import { WhatsAppFloatButton } from '../../components/WhatsAppFloatButton.tsx';
import VisitorHeader from './components/VisitorHeader.tsx';
import MobileNavDrawer from './components/MobileNavDrawer.tsx';
import RegistrationModal from './components/RegistrationModal.tsx';
import BookingsModal from './components/BookingsModal.tsx';
import BookingPopupModal from './components/BookingPopupModal.tsx';
import HeroSection from './sections/HeroSection.tsx';
import ComoFuncionaSection from './sections/ComoFuncionaSection.tsx';
import PlanosSection from './sections/PlanosSection.tsx';
import ServicosSection from './sections/ServicosSection.tsx';
import ExpedienteSection from './sections/ExpedienteSection.tsx';
import ProdutosSection from './sections/ProdutosSection.tsx';
import DepoimentosSection from './sections/DepoimentosSection.tsx';
import LocalizacaoSection from './sections/LocalizacaoSection.tsx';
import FinalCtaSection from './sections/FinalCtaSection.tsx';
import Footer from './sections/Footer.tsx';
import { useVisitorProfile } from './hooks/useVisitorProfile.ts';

interface VisitorLayoutProps {
  services: Servico[];
  products: Produto[];
  onLoginClick: () => void;
  onBookingSuccess: () => void;
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
  } | null;
  onClientLogin: (client: any) => void;
  onClientLogout: () => void;
}

export default function VisitorLayout({ 
  services, 
  products, 
  onLoginClick,
  onBookingSuccess,
  loggedClient,
  onClientLogin,
  onClientLogout
}: VisitorLayoutProps) {
  const [showProfilePop, setShowProfilePop] = React.useState(false);
  const [showBookingsModal, setShowBookingsModal] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Booking popup modal state
  const [showBookingPopup, setShowBookingPopup] = React.useState(false);
  const [preselectedService, setPreselectedService] = React.useState<Servico | null>(null);
  
  // Display limits state for Services and Products
  const [showAllServices, setShowAllServices] = React.useState(false);
  const [showAllProducts, setShowAllProducts] = React.useState(false);

  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  // Central registration popup for new users
  const [showRegistrationModal, setShowRegistrationModal] = React.useState(false);

  const profile = useVisitorProfile({
    loggedClient,
    onClientLogin,
    onRegistrationSaved: () => setShowRegistrationModal(false),
    bookingsVisible: showProfilePop || showBookingsModal
  });

  // Register global service selector for direct service card clicks
  React.useEffect(() => {
    (window as any).selectBarberService = (s: Servico) => {
      setPreselectedService(s);
      setShowBookingPopup(true);
    };
    return () => {
      delete (window as any).selectBarberService;
    };
  }, []);

  const openBooking = () => {
    setPreselectedService(null);
    setShowBookingPopup(true);
  };

  const openBookingForService = (service: Servico) => {
    setPreselectedService(service);
    setShowBookingPopup(true);
  };

  const closeBookingPopup = () => {
    setShowBookingPopup(false);
    setPreselectedService(null);
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) console.error('Login Google:', error.message);
      setShowProfilePop(false);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative font-sans transition-colors duration-300 selection:bg-primary/20 selection:text-primary">
      <WhatsAppFloatButton />
      
      <VisitorHeader
        loggedClient={loggedClient}
        onLoginClick={onLoginClick}
        showProfilePop={showProfilePop}
        onToggleProfilePop={() => setShowProfilePop(!showProfilePop)}
        onCloseProfilePop={() => setShowProfilePop(false)}
        onShowBookings={() => {
          setShowProfilePop(false);
          setShowBookingsModal(true);
        }}
        onClientLogout={() => {
          onClientLogout();
          setShowProfilePop(false);
        }}
        isGoogleLoading={isGoogleLoading}
        onGoogleLogin={handleGoogleLogin}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        onOpenBooking={openBooking}
      />

      <MobileNavDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenBooking={() => {
          setMobileMenuOpen(false);
          setPreselectedService(null);
          setShowBookingPopup(true);
        }}
      />

      <HeroSection onOpenBooking={openBooking} />

      <ComoFuncionaSection onOpenBooking={openBooking} />

      <PlanosSection onLoginClick={onLoginClick} />

      {/* Main Dynamic Content Container: Services & Products (com limite configurável) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">
        <ServicosSection
          services={services}
          showAllServices={showAllServices}
          onToggleShowAll={() => setShowAllServices(!showAllServices)}
          onSelectService={openBookingForService}
        />

        <ExpedienteSection />

        <ProdutosSection
          products={products}
          showAllProducts={showAllProducts}
          onToggleShowAll={() => setShowAllProducts(!showAllProducts)}
        />
      </main>

      <DepoimentosSection />

      <LocalizacaoSection />

      <FinalCtaSection onOpenBooking={openBooking} />

      <Footer />

      {/* Modals & Registration Popups */}

      <RegistrationModal
        open={showRegistrationModal}
        editNome={profile.editNome}
        onEditNomeChange={profile.setEditNome}
        editTelefone={profile.editTelefone}
        onEditTelefoneChange={profile.setEditTelefone}
        editFoto={profile.editFoto}
        isDragging={profile.isDragging}
        onDragOver={profile.handleDragOver}
        onDragLeave={profile.handleDragLeave}
        onDrop={profile.handleDrop}
        onFileChange={profile.handleFileChange}
        onSubmit={profile.handleSaveNewRegistration}
        onExit={() => {
          onClientLogout();
          setShowRegistrationModal(false);
        }}
      />

      <BookingsModal
        open={showBookingsModal}
        onClose={() => setShowBookingsModal(false)}
        loadingBookings={profile.loadingBookings}
        clientBookings={profile.clientBookings}
        services={services}
      />

      <BookingPopupModal
        open={showBookingPopup}
        services={services}
        loggedClient={loggedClient}
        onClientLogin={onClientLogin}
        onBookingSuccess={() => {
          onBookingSuccess();
          profile.fetchClientBookings();
          setShowBookingPopup(false);
          setPreselectedService(null);
        }}
        onClose={closeBookingPopup}
        preselectedService={preselectedService}
      />
    </div>
  );
}
