import React from 'react';
import { Menu, X } from 'lucide-react';
import Logo from '../../../components/Logo.tsx';
import { ThemeToggle } from '../../../components/ThemeToggle.tsx';

interface ClientHeaderProps {
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
    observacoes?: string;
  };
  mobileNavOpen: boolean;
  onToggleMobileNav: () => void;
}

export default function ClientHeader({ loggedClient, mobileNavOpen, onToggleMobileNav }: ClientHeaderProps) {
  return (
    <header className="lg:hidden sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <Logo className="h-10 w-auto object-contain shrink-0" />
      </div>

      <div className="flex items-center gap-2.5">
        <ThemeToggle />

        {/* User Profile Avatar */}
        <div className="w-8 h-8 rounded-full border border-primary/60 overflow-hidden bg-background shrink-0">
          {loggedClient.foto_url ? (
            <img src={loggedClient.foto_url} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-primary font-bold text-xs uppercase">
              {loggedClient.nome.charAt(0)}
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          type="button"
          onClick={onToggleMobileNav}
          className="p-2 rounded-xl bg-accent/60 hover:bg-accent text-foreground border border-border/80 transition cursor-pointer flex items-center justify-center"
          aria-label="Abrir menu do cliente"
          title="Menu do cliente"
        >
          {mobileNavOpen ? <X className="w-5 h-5 text-primary" /> : <Menu className="w-5 h-5 text-primary" />}
        </button>
      </div>
    </header>
  );
}
