import React from 'react';
import { motion } from 'motion/react';
import { Check, Crown, Star } from 'lucide-react';

interface PlanosSectionProps {
  onLoginClick: () => void;
}

export default function PlanosSection({ onLoginClick }: PlanosSectionProps) {
  return (
    <section id="planos" className="py-24 bg-background border-b border-border scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-3">
          <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Crown className="w-3.5 h-3.5" /> Clube VIP
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground">
            Nossos Planos Mensais
          </h2>
          <p className="text-muted-foreground text-base max-w-2xl mx-auto font-light">
            Assine um de nossos planos e mantenha seu visual sempre impecável pagando um valor fixo por mês.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {/* Plan 1: Essential */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            onClick={onLoginClick}
            className="relative flex flex-col bg-card/80 border border-border/80 rounded-2xl p-8 shadow-md hover:shadow-xl hover:border-primary/40 transition duration-300 cursor-pointer"
          >
            <div className="mb-4">
              <h3 className="text-2xl font-serif font-bold text-foreground">Essential</h3>
              <p className="text-xs text-muted-foreground mt-1">Cortes com frequência livre</p>
            </div>
            
            <div className="my-4">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Por apenas</span>
              <div className="flex items-baseline text-foreground">
                <span className="text-xl font-bold">R$</span>
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight mx-1">109</span>
                <span className="text-lg font-bold text-muted-foreground">,99</span>
                <span className="text-muted-foreground ml-1 text-xs font-medium">/mês</span>
              </div>
            </div>
            
            <p className="text-muted-foreground text-xs leading-relaxed mb-6 min-h-[60px]">
              O essencial para manter seu visual sempre em dia. Ideal para quem deseja cortes ilimitados com praticidade e economia.
            </p>
            
            <div className="flex-1 border-t border-border/60 pt-6">
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Corte ilimitado</span>
                </li>
              </ul>
            </div>
            
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); onLoginClick(); }}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-all duration-300 mt-auto cursor-pointer border border-border"
            >
              Assinar Essential
            </button>
          </motion.div>

          {/* Plan 2: Premium (Mais Escolhido) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            onClick={onLoginClick}
            className="relative flex flex-col bg-card border-2 border-primary/60 rounded-2xl p-8 shadow-xl shadow-primary/10 hover:shadow-primary/20 transition duration-300 md:-mt-2 md:mb-[-0.5rem] cursor-pointer"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-bold px-4 py-1 rounded-full text-xs uppercase tracking-wider shadow-md text-gold-glow">
              Mais Escolhido
            </div>
            
            <div className="mb-4 pt-2">
              <h3 className="text-2xl font-serif font-bold text-primary flex items-center gap-1.5">
                Premium
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Cabelo e barba sempre perfeitos</p>
            </div>
            
            <div className="my-4">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Por apenas</span>
              <div className="flex items-baseline text-foreground">
                <span className="text-xl font-bold">R$</span>
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight mx-1 text-primary">149</span>
                <span className="text-lg font-bold text-muted-foreground">,99</span>
                <span className="text-muted-foreground ml-1 text-xs font-medium">/mês</span>
              </div>
            </div>
            
            <p className="text-muted-foreground text-xs leading-relaxed mb-6 min-h-[60px]">
              Mais estilo e cuidado em cada visita. Perfeito para quem gosta de manter o cabelo e a barba sempre impecáveis.
            </p>
            
            <div className="flex-1 border-t border-border/60 pt-6">
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Corte ilimitado</span>
                </li>
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Barba ilimitada</span>
                </li>
              </ul>
            </div>
            
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); onLoginClick(); }}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground transition-all duration-300 shadow-md shadow-primary/20 text-gold-glow cursor-pointer"
            >
              Assinar Premium
            </button>
          </motion.div>

          {/* Plan 3: Exclusive */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            onClick={onLoginClick}
            className="relative flex flex-col bg-card/80 border border-border/80 rounded-2xl p-8 shadow-md hover:shadow-xl hover:border-primary/40 transition duration-300 cursor-pointer"
          >
            <div className="mb-4">
              <h3 className="text-2xl font-serif font-bold text-foreground flex items-center justify-between">
                Exclusive
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Experiência VIP completa</p>
            </div>
            
            <div className="my-4">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Por apenas</span>
              <div className="flex items-baseline text-foreground">
                <span className="text-xl font-bold">R$</span>
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight mx-1">199</span>
                <span className="text-lg font-bold text-muted-foreground">,99</span>
                <span className="text-muted-foreground ml-1 text-xs font-medium">/mês</span>
              </div>
            </div>
            
            <p className="text-muted-foreground text-xs leading-relaxed mb-6 min-h-[60px]">
              A experiência mais completa da barbearia. O máximo em cuidado, estilo e exclusividade para qualquer ocasião.
            </p>
            
            <div className="flex-1 border-t border-border/60 pt-6">
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Corte ilimitado</span>
                </li>
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Barba ilimitada</span>
                </li>
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Sobrancelha ilimitada</span>
                </li>
                <li className="flex items-center text-foreground text-sm">
                  <Check className="w-4 h-4 text-emerald-500 mr-2.5 shrink-0" strokeWidth={3} />
                  <span className="font-medium">Penteado ilimitado</span>
                </li>
              </ul>
            </div>
            
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); onLoginClick(); }}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-all duration-300 mt-auto cursor-pointer border border-border"
            >
              Assinar Exclusive
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
