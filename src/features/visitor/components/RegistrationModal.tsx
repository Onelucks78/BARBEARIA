import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, User } from 'lucide-react';

interface RegistrationModalProps {
  open: boolean;
  editNome: string;
  onEditNomeChange: (value: string) => void;
  editTelefone: string;
  onEditTelefoneChange: (value: string) => void;
  editFoto: string;
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onExit: () => void;
}

export default function RegistrationModal({
  open,
  editNome,
  onEditNomeChange,
  editTelefone,
  onEditTelefoneChange,
  editFoto,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileChange,
  onSubmit,
  onExit
}: RegistrationModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-sm bg-card border border-border rounded-xl shadow-2xl p-6 md:p-8 z-10 text-left space-y-5"
          >
            <div className="text-center space-y-1.5 pb-1">
              <div className="w-12 h-12 rounded-full border border-primary overflow-hidden bg-background mx-auto flex items-center justify-center text-muted-foreground mb-1">
                {editFoto ? (
                  <img src={editFoto} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <h3 className="font-semibold text-lg text-foreground">Concluir seu Registro</h3>
              <p className="text-xs text-muted-foreground uppercase tracking-widest leading-relaxed">
                Insira seus dados para salvar seu perfil
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground block">Nome Completo:</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Emerson Santiago"
                    value={editNome}
                    onChange={(e) => onEditNomeChange(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground block">WhatsApp / Celular com DDD:</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: (64) 98765-4321"
                    value={editTelefone}
                    onChange={(e) => onEditTelefoneChange(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground block">Foto de Perfil:</label>
                  <div 
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`relative w-full border border-dashed rounded-lg p-4 text-center flex flex-col items-center justify-center transition cursor-pointer ${isDragging ? 'border-primary bg-primary/5' : 'border-border bg-background/60 hover:border-primary/40'}`}
                  >
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={onFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      id="registration-upload-input"
                    />
                    <div className="flex flex-col items-center gap-1">
                      {editFoto ? (
                        <div className="relative w-11 h-11 rounded-full overflow-hidden border border-primary/40 mb-1">
                          <img src={editFoto} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 hover:opacity-100 transition duration-155">
                            <Camera className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      ) : (
                        <Camera className="w-6 h-6 text-muted-foreground mb-1" />
                      )}
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Arraste sua foto aqui ou Clique
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center gap-3">
                <button
                  type="button"
                  onClick={onExit}
                  className="flex-1 bg-card border border-border hover:border-red-400/40 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 text-xs uppercase tracking-widest font-bold px-3 py-3 rounded-lg transition cursor-pointer text-center"
                >
                  Sair
                </button>
                <button
                  type="submit"
                  className="flex-[2] bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-bold px-3 py-3 rounded-lg text-center transition cursor-pointer shadow-lg"
                >
                  Salvar e Avançar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
