import React from 'react';
import { Menu, User, X } from 'lucide-react';
import Logo from '../../../components/Logo.tsx';
import { ThemeToggle } from '../../../components/ThemeToggle.tsx';
import ProfilePopover from './ProfilePopover.tsx';

interface VisitorHeaderProps {
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
  } | null;
  onLoginClick: () => void;
  showProfilePop: boolean;
  onToggleProfilePop: () => void;
  onCloseProfilePop: () => void;
  onShowBookings: () => void;
  onClientLogout: () => void;
  isGoogleLoading: boolean;
  onGoogleLogin: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onOpenBooking: () => void;
}

export default function VisitorHeader({
  loggedClient,
  onLoginClick,
  showProfilePop,
  onToggleProfilePop,
  onCloseProfilePop,
  onShowBookings,
  onClientLogout,
  isGoogleLoading,
  onGoogleLogin,
  mobileMenuOpen,
  onToggleMobileMenu,
  onOpenBooking
}: VisitorHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md text-foreground border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center min-w-0">
          <a href="#" className="flex items-center">
            <Logo className="h-14 sm:h-16 md:h-20 lg:h-22 max-h-[72px] w-auto object-contain shrink-0 hover:scale-105 transition-transform duration-300" />
          </a>
        </div>
        
        <nav className="hidden md:flex items-center gap-7 text-xs uppercase tracking-[0.2em] font-bold text-foreground">
          <a href="#como-funciona" className="hover:text-primary transition-colors relative py-1 group/nav">
            Como Funciona
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover/nav:w-full transition-all duration-300"></span>
          </a>
          <a href="#planos" className="hover:text-primary transition-colors relative py-1 group/nav">
            Planos
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover/nav:w-full transition-all duration-300"></span>
          </a>
          <a href="#servicos" className="hover:text-primary transition-colors relative py-1 group/nav">
            Serviços
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover/nav:w-full transition-all duration-300"></span>
          </a>
          <a href="#produtos" className="hover:text-primary transition-colors relative py-1 group/nav">
            Vitrine
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover/nav:w-full transition-all duration-300"></span>
          </a>
          <a href="#depoimentos" className="hover:text-primary transition-colors relative py-1 group/nav">
            Clientes
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover/nav:w-full transition-all duration-300"></span>
          </a>
          <a href="#localizacao" className="hover:text-primary transition-colors relative py-1 group/nav">
            Localização
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover/nav:w-full transition-all duration-300"></span>
          </a>
        </nav>

        <div className="flex items-center gap-2.5 md:gap-4 relative shrink-0">
          <ThemeToggle className="hidden sm:inline-flex" />

          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden md:inline-flex bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-xs uppercase tracking-[0.18em] px-5 py-2.5 rounded-lg shadow-md shadow-primary/20 hover:shadow-primary/35 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer text-gold-glow"
          >
            Agende Já
          </button>

          {/* Hamburger Button for Mobile */}
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-xl text-foreground hover:bg-accent border border-border/80 transition cursor-pointer flex items-center justify-center bg-card shadow-sm"
            aria-label="Menu principal"
            title="Abrir menu de navegação"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-primary" /> : <Menu className="w-5 h-5 text-primary" />}
          </button>

          {/* Profile configuration popover */}
          <div className="relative shrink-0">
            {loggedClient ? (
              <button
                type="button"
                onClick={onToggleProfilePop}
                className="w-10 h-10 rounded-full border border-primary/40 overflow-hidden flex items-center justify-center bg-muted transition hover:scale-105 cursor-pointer shrink-0 shadow-sm hover:shadow-md"
                title="Configurar seu perfil"
                id="perfil-avatar-btn"
              >
                {loggedClient.foto_url ? (
                  <img 
                    src={loggedClient.foto_url} 
                    alt={loggedClient.nome} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-primary text-xs sm:text-sm font-bold font-sans uppercase">
                    {loggedClient.nome.charAt(0)}
                  </div>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onLoginClick}
                className="w-10 h-10 rounded-full border border-primary/30 flex items-center justify-center bg-primary/10 hover:bg-primary/20 transition text-primary hover:text-primary/80 cursor-pointer shrink-0 shadow-sm"
                title="Acesse sua área de cliente"
                id="perfil-guest-btn"
              >
                <User className="w-4 h-4" />
              </button>
            )}

            {/* Pop de Perfil Modal */}
            <ProfilePopover
              open={showProfilePop}
              loggedClient={loggedClient}
              isGoogleLoading={isGoogleLoading}
              onClose={onCloseProfilePop}
              onShowBookings={onShowBookings}
              onLogout={onClientLogout}
              onGoogleLogin={onGoogleLogin}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
