import React from 'react';
import { Check } from 'lucide-react';

interface PerfilTabProps {
  profileName: string;
  onProfileNameChange: (value: string) => void;
  profilePhone: string;
  onProfilePhoneChange: (value: string) => void;
  profileSaveSuccess: boolean;
  profileError: string;
  onSubmit: (e: React.FormEvent) => void;
}

export default function PerfilTab({
  profileName,
  onProfileNameChange,
  profilePhone,
  onProfilePhoneChange,
  profileSaveSuccess,
  profileError,
  onSubmit
}: PerfilTabProps) {
  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Editar Perfil</h2>
        <p className="text-muted-foreground text-xs mt-1">Mantenha seu nome e WhatsApp atualizados — é assim que avisamos sobre seus horários e promoções.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {profileSaveSuccess && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs text-center rounded-xl flex items-center justify-center gap-1.5 font-bold">
            <Check className="w-4 h-4" /> DADOS ATUALIZADOS COM SUCESSO!
          </div>
        )}
        {profileError && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 text-xs text-center rounded-xl font-medium">
            {profileError}
          </div>
        )}

        <div className="bg-card/80 p-6 rounded-2xl border border-border/80 space-y-4 shadow-sm">
          <div className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground block">Nome Completo:</label>
              <input type="text" required value={profileName} onChange={(e) => onProfileNameChange(e.target.value)} className="w-full bg-background border border-border/80 rounded-xl px-3.5 py-2.5 text-foreground focus:outline-none focus:border-primary" />
            </div>

            <div className="space-y-1">
              <label className="text-xs uppercase tracking-wider font-bold text-muted-foreground block">WhatsApp / Celular com DDD:</label>
              <input type="text" required value={profilePhone} onChange={(e) => onProfilePhoneChange(e.target.value)} className="w-full bg-background border border-border/80 rounded-xl px-3.5 py-2.5 text-foreground focus:outline-none focus:border-primary" />
            </div>
          </div>

          <button type="submit" className="w-full bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl transition shadow-md cursor-pointer text-gold-glow">
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
}
