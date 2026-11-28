import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, X } from 'lucide-react';
import { Servico } from '../../../types.ts';

interface BookingsModalProps {
  open: boolean;
  onClose: () => void;
  loadingBookings: boolean;
  clientBookings: any[];
  services: Servico[];
}

export default function BookingsModal({
  open,
  onClose,
  loadingBookings,
  clientBookings,
  services
}: BookingsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md cursor-pointer"
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-md bg-card border border-border rounded-xl shadow-2xl p-6 md:p-8 z-10 text-left space-y-5"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition cursor-pointer p-1.5 rounded-lg hover:bg-accent border border-transparent hover:border-border"
              title="Fechar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 pb-1">
              <h3 className="font-semibold text-xl text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" /> Meus Agendamentos
              </h3>
              <p className="text-xs text-muted-foreground uppercase tracking-widest leading-relaxed">
                Confira suas sessões agendadas na Detalhe Barbearia
              </p>
            </div>

            <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
              {loadingBookings ? (
                <div className="text-center py-8 space-y-2">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <span className="text-xs text-muted-foreground uppercase tracking-widest block">Buscando suas sessões...</span>
                </div>
              ) : clientBookings.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground space-y-2">
                  <Clock className="w-8 h-8 mx-auto opacity-35 text-primary" />
                  <p className="text-xs text-muted-foreground">Nenhum agendamento ativo.</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Escolha um horário e garanta sua sessão!</p>
                </div>
              ) : (
                clientBookings.map((b) => {
                  const bSrvIds = b.servico_id.includes(',') ? b.servico_id.split(',') : [b.servico_id];
                  const bServices = services.filter(s => bSrvIds.includes(s.id));
                  const servicesNames = bServices.length > 0 
                    ? bServices.map(s => s.nome).join(', ') 
                    : 'Serviço Personalizado';
                  
                  const [dayDate, timePart] = b.inicio_em.split('T');
                  const formattedDate = dayDate.split('-').reverse().join('/');
                  const formattedTime = timePart ? timePart.slice(0, 5) : '00:00';
                  
                  return (
                    <div 
                      key={b.id} 
                      className="p-4 bg-background border border-border/80 rounded-xl hover:border-primary/40 transition space-y-3"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold uppercase text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                            Código: {b.id}
                          </span>
                          <h5 className="font-bold text-sm text-foreground mt-1">
                            {servicesNames}
                          </h5>
                        </div>
                        
                        <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full tracking-wider ${
                          b.status === 'confirmado' ? 'bg-primary/20 text-primary border border-primary/35' :
                          b.status === 'agendado' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                          b.status === 'concluido' ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' :
                          'bg-card text-muted-foreground border border-border'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                      
                      <div className="pt-2 text-xs text-muted-foreground border-t border-border/60 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          Data: <span className="text-foreground font-medium">{formattedDate}</span>
                        </span>
                        <span className="flex items-center gap-1.5 font-bold">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                          Horário: <span className="text-primary">{formattedTime}h</span>
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-border">
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-background hover:bg-card border border-border hover:border-primary/40 text-muted-foreground text-xs uppercase tracking-widest font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Fechar Janela
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
