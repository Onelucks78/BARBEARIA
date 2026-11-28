import React from 'react';
import { motion } from 'motion/react';
import { Calendar } from 'lucide-react';

interface FinalCtaSectionProps {
  onOpenBooking: () => void;
}

export default function FinalCtaSection({ onOpenBooking }: FinalCtaSectionProps) {
  return (
    <section className="relative py-24 overflow-hidden bg-card/60 border-t border-border">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,97,194,0.1),transparent_70%)] pointer-events-none" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground">
            Chegou a hora de dar um <span className="text-primary text-gold-glow">upgrade</span> no visual.
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto font-light">
            Não deixe sua imagem para depois. Agende agora e experimente o padrão Detalhe Barbearia.
          </p>
          
          <motion.button
            type="button"
            onClick={onOpenBooking}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold rounded-xl text-lg shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 text-gold-glow cursor-pointer"
          >
            <Calendar className="w-6 h-6 mr-3" />
            Agendar meu horário agora
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
