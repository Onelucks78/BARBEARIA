import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Crown, Star } from 'lucide-react';

interface HeroSectionProps {
  onOpenBooking: () => void;
}

export default function HeroSection({ onOpenBooking }: HeroSectionProps) {
  return (
    <section className="relative min-h-0 sm:min-h-[75vh] flex items-center justify-center overflow-hidden bg-background py-10 sm:py-20 border-b border-border">
      {/* Decorative ambient lighting */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(0,97,194,0.12),transparent_65%)] dark:bg-[radial-gradient(circle_at_50%_30%,rgba(41,155,255,0.14),transparent_65%)] pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
           style={{ backgroundImage: "url('https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=2070&q=80')" }} />
      
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-4 sm:space-y-6 max-w-4xl mx-auto"
        >
          {/* Rating Stars Badge (Acima do título) */}
          <div className="inline-flex items-center gap-2 bg-muted/60 dark:bg-zinc-900/80 px-4 py-2 rounded-full border border-border/80 text-xs font-semibold shadow-sm">
            <div className="flex space-x-1 text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-muted-foreground font-medium text-xs">
              Avaliação 5 estrelas no Google Maps
            </span>
          </div>

          {/* Main Headline (Fonte Serif Elegante) */}
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-serif font-bold leading-[1.1] text-foreground tracking-tight">
            Conquiste um <span className="text-primary text-gold-glow">visual impecável</span> sem abrir mão do conforto.
          </h1>
          
          {/* Subtitle */}
          <p className="text-sm sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed">
            Cortes modernos, alinhamento perfeito e um atendimento premium que renova não apenas sua imagem, mas sua confiança.
          </p>
          
          {/* CTA Buttons with Gold Glow effect */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-4">
            <motion.button
              type="button"
              onClick={onOpenBooking}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 sm:py-4 bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 text-gold-glow cursor-pointer"
            >
              <Calendar className="w-5 h-5 mr-2.5 text-primary-foreground" />
              Agendar meu horário agora
            </motion.button>

            <a
              href="#planos"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 sm:py-4 bg-card hover:bg-accent text-foreground font-semibold text-sm sm:text-base rounded-xl border border-border hover:border-primary/40 transition-all duration-300 shadow-sm hover:scale-105"
            >
              <Crown className="w-5 h-5 mr-2 text-primary" />
              Ver Planos Mensais
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
