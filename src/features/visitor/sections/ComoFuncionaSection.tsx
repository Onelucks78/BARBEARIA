import React from 'react';
import { motion } from 'motion/react';
import { CalendarCheck, Scissors, Star } from 'lucide-react';

interface ComoFuncionaSectionProps {
  onOpenBooking: () => void;
}

export default function ComoFuncionaSection({ onOpenBooking }: ComoFuncionaSectionProps) {
  const steps = [
    {
      icon: <CalendarCheck className="w-7 h-7 text-primary" />,
      title: "1. Agende online",
      description: "Escolha o melhor dia e horário pelo nosso sistema de agendamento rápido em menos de 1 minuto."
    },
    {
      icon: <Scissors className="w-7 h-7 text-primary" />,
      title: "2. Chegue e relaxe",
      description: "Seja atendido no horário marcado, tome uma bebida gelada e deixe o visual nas mãos de especialistas."
    },
    {
      icon: <Star className="w-7 h-7 text-primary fill-primary/20" />,
      title: "3. Saia renovado",
      description: "Volte para a sua rotina com a confiança lá em cima e a aparência impecável que você merece."
    }
  ];

  return (
    <section id="como-funciona" className="py-12 sm:py-24 bg-card/40 border-b border-border scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground">
            Como funciona
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto font-light">
            Três passos simples para você transformar a sua imagem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
          {/* Connector line for desktop */}
          <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-border/60 z-0" />

          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="relative z-10 flex flex-col items-center text-center glass-panel-premium rounded-2xl p-8 border border-border/60 bg-card/80 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className="w-20 h-20 bg-background border-2 border-primary/30 rounded-full flex items-center justify-center mb-6 shadow-md group-hover:border-primary group-hover:scale-110 transition duration-300">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3 font-serif">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs font-light">{step.description}</p>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <motion.button
            type="button"
            onClick={onOpenBooking}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-base rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/35 transition-all duration-300 text-gold-glow cursor-pointer"
          >
            Quero agendar meu horário
          </motion.button>
        </div>
      </div>
    </section>
  );
}
