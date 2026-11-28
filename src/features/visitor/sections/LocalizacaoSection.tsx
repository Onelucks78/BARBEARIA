import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';

export default function LocalizacaoSection() {
  return (
    <section id="localizacao" className="py-20 bg-background scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
          <h2 className="font-serif font-bold text-3xl sm:text-4xl text-foreground">Localização</h2>
          <p className="text-muted-foreground text-xs">Venha nos visitar, estamos te esperando em Rio Verde - GO</p>
        </div>

        <div className="glass-panel-premium rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-border bg-card/60">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0 text-primary">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-foreground text-base">Detalhe Barbearia</h3>
              <p className="text-muted-foreground text-xs mt-1 leading-relaxed max-w-md">
                R. Osório Coelho de Moraes, 1745 - Jardim Goiás, Rio Verde - GO, 75901-020, Brasil
              </p>
            </div>
          </div>
          <a
            href="https://maps.app.goo.gl/89FiBkKVk3f4rxQa8"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-primary-foreground text-xs uppercase tracking-widest font-bold px-6 py-3.5 rounded-xl flex items-center gap-2 shadow-md hover:shadow-primary/30 transition text-gold-glow"
          >
            <MapPin className="w-4 h-4" /> Ver no Google Maps <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
