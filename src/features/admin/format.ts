// Helpers de formatação usados pelas abas do painel admin.

// Reexporta a convenção de data do projeto (src/lib/data-local.ts) para manter
// uma implementação só.
export { getLocalDateString } from '../../lib/data-local.ts';

export const formatBRL = (val: number): string => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
};

export const getDayName = (dayIdx: number): string => {
  const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  return days[dayIdx];
};

export const getWhatsAppLink = (telefone: string): string => {
  const digits = (telefone || '').replace(/\D/g, '');
  const withCountry = digits.startsWith('55') ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}`;
};

