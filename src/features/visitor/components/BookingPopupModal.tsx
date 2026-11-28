import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Servico } from '../../../types.ts';
import BookingWizard from '../../booking/BookingWizard.tsx';

interface BookingPopupModalProps {
  open: boolean;
  services: Servico[];
  loggedClient: {
    nome: string;
    email: string;
    telefone: string;
    foto_url?: string;
  } | null;
  onClientLogin: (client: any) => void;
  onBookingSuccess: () => void;
  onClose: () => void;
  preselectedService: Servico | null;
}

export default function BookingPopupModal({
  open,
  services,
  loggedClient,
  onClientLogin,
  onBookingSuccess,
  onClose,
  preselectedService
}: BookingPopupModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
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
            className="relative z-10 w-full h-[95dvh] max-h-[820px] md:w-[95vw] md:max-w-4xl rounded-xl overflow-hidden shadow-2xl flex flex-col my-auto"
          >
            <BookingWizard
              services={services}
              onBookingSuccess={onBookingSuccess}
              loggedClient={loggedClient}
              onClientLogin={onClientLogin}
              popupMode
              onClosePopup={onClose}
              preselectedService={preselectedService}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
