import { useEffect, useRef, useState } from 'react';
import { Servico } from '../../../types.ts';

interface UseWizardChromeParams {
  popupMode: boolean;
  services: Servico[];
  step: number;
  setSelectedServices: (services: Servico[]) => void;
  setStep: (step: number) => void;
}

/**
 * Comportamento de "moldura" do wizard: modo tela cheia no mobile, atalhos por
 * hash (#agendar-sessao) e o helper global de clique direto em serviço.
 */
export function useWizardChrome({
  popupMode,
  services,
  step,
  setSelectedServices,
  setStep
}: UseWizardChromeParams) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Auto-open mobile wizard on mount (popupMode)
  useEffect(() => {
    if (popupMode && window.innerWidth < 768) {
      setIsMobileOpen(true);
    }
  }, [popupMode]);

  // Listen to hashchange to open mobile full-screen wizard and register selectBarberService helper
  useEffect(() => {
    if (popupMode) return;

    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#agendar-sessao' || hash === '#agendar-sessao-teaser') {
        const isMobile = window.innerWidth < 768;
        if (isMobile) {
          setIsMobileOpen(true);
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);

    // Register simple window helper for direct service clicks
    (window as any).selectBarberService = (s: Servico) => {
      setSelectedServices([s]);
      
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        setIsMobileOpen(true);
      }
      
      setStep(1); // Reset to services step with preselected service, but let user see it
      
      const element = document.getElementById('agendar-sessao');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      delete (window as any).selectBarberService;
    };
  }, [services, popupMode]);

  // Scroll to top of content of active step when step changes
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [step]);

  return { isMobileOpen, setIsMobileOpen, contentRef };
}
