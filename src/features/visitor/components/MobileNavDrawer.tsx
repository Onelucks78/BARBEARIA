import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ChevronDown, Crown, X } from 'lucide-react';
import { ThemeToggle } from '../../../components/ThemeToggle.tsx';

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenBooking: () => void;
}

export default function MobileNavDrawer({ open, onClose, onOpenBooking }: MobileNavDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
          />
          <motion.div
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-20 left-0 right-0 bg-card/95 backdrop-blur-xl border-b border-border shadow-2xl p-6 z-50 md:hidden flex flex-col space-y-4 max-h-[calc(100vh-80px)] overflow-y-auto"
          >
            <nav className="flex flex-col space-y-2 text-sm font-bold uppercase tracking-wider text-foreground">
              <a 
                href="#como-funciona" 
                onClick={onClose} 
                className="p-3 rounded-xl hover:bg-accent hover:text-primary transition flex items-center justify-between border border-border/40 bg-card/40"
              >
                <span>Como Funciona</span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-primary" />
              </a>
              <a 
                href="#planos" 
                onClick={onClose} 
                className="p-3 rounded-xl hover:bg-accent hover:text-primary transition flex items-center justify-between border border-border/40 bg-card/40"
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-4 h-4 text-primary" /> Planos VIP
                </span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-primary" />
              </a>
              <a 
                href="#servicos" 
                onClick={onClose} 
                className="p-3 rounded-xl hover:bg-accent hover:text-primary transition flex items-center justify-between border border-border/40 bg-card/40"
              >
                <span>Serviços</span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-primary" />
              </a>
              <a 
                href="#produtos" 
                onClick={onClose} 
                className="p-3 rounded-xl hover:bg-accent hover:text-primary transition flex items-center justify-between border border-border/40 bg-card/40"
              >
                <span>Vitrine de Produtos</span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-primary" />
              </a>
              <a 
                href="#depoimentos" 
                onClick={onClose} 
                className="p-3 rounded-xl hover:bg-accent hover:text-primary transition flex items-center justify-between border border-border/40 bg-card/40"
              >
                <span>Avaliações dos Clientes</span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-primary" />
              </a>
              <a 
                href="#localizacao" 
                onClick={onClose} 
                className="p-3 rounded-xl hover:bg-accent hover:text-primary transition flex items-center justify-between border border-border/40 bg-card/40"
              >
                <span>Nossa Localização</span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-primary" />
              </a>
            </nav>

            <div className="pt-3 border-t border-border/80 flex flex-col gap-3">
              <button
                type="button"
                onClick={onOpenBooking}
                className="w-full bg-gradient-to-r from-primary via-primary/90 to-primary/80 text-primary-foreground font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-md cursor-pointer text-gold-glow flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Agende Já seu Horário
              </button>

              <div className="flex items-center justify-between px-2 pt-1">
                <span className="text-xs text-muted-foreground font-medium">Alternar Tema Visual:</span>
                <ThemeToggle />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
