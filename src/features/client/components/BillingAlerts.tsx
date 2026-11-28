import React from 'react';
import { CreditCard } from 'lucide-react';

export interface BillingAlertsProps {
  checkoutError: string;
  showPortalShortcut: boolean;
  isOpeningPortal: boolean;
  onOpenPortal: () => void;
  cancelError: string;
  cancelNotice: string;
}

/**
 * Avisos do fluxo de cobrança (checkout / cancelamento) — usados nas duas visões da aba "Meu Plano".
 */
export default function BillingAlerts({
  checkoutError,
  showPortalShortcut,
  isOpeningPortal,
  onOpenPortal,
  cancelError,
  cancelNotice
}: BillingAlertsProps) {
  return (
    <>
      {checkoutError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 text-xs text-center rounded-xl font-medium space-y-2">
          <p>{checkoutError}</p>
          {showPortalShortcut && (
            <button
              type="button"
              onClick={onOpenPortal}
              disabled={isOpeningPortal}
              className="inline-flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-bold text-[11px] uppercase tracking-wider px-3 py-2 rounded-xl transition cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" /> {isOpeningPortal ? 'Abrindo portal...' : 'Abrir portal de faturamento'}
            </button>
          )}
        </div>
      )}
      {cancelError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 text-xs text-center rounded-xl font-medium">
          {cancelError}
        </div>
      )}
      {cancelNotice && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs text-center rounded-xl font-medium">
          {cancelNotice}
        </div>
      )}
    </>
  );
}
