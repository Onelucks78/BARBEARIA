import React from 'react';
import { Instagram, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border py-12 text-center text-muted-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col items-center justify-center">
          <span className="text-2xl font-serif font-bold text-foreground tracking-widest uppercase mb-4 text-gold-glow">
            Detalhe <span className="text-primary">Barbearia</span>
          </span>
          
          <div className="flex space-x-6 my-4">
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors p-2 rounded-full hover:bg-muted">
              <span className="sr-only">Instagram</span>
              <Instagram className="w-5 h-5" />
            </a>
            <a 
              href="https://maps.app.goo.gl/89FiBkKVk3f4rxQa8" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-muted-foreground hover:text-primary transition-colors p-2 rounded-full hover:bg-muted"
            >
              <span className="sr-only">Localização</span>
              <MapPin className="w-5 h-5" />
            </a>
          </div>
          
          <p className="flex items-center justify-center text-xs text-muted-foreground font-medium">
            <MapPin className="w-3.5 h-3.5 mr-1.5 text-primary" />
            Rio Verde, GO - Brasil
          </p>
        </div>
        
        <div className="pt-6 border-t border-border/60 text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Detalhe Barbearia. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
