export interface PlanoAssinatura {
  key: string;
  nome: string;
  preco: number;
  descricao: string;
  beneficios: string[];
  destaque?: boolean;
}

// Planos de assinatura — chaves canônicas usadas em subscription.plan (essential | premium | exclusive)
export const PLANOS: PlanoAssinatura[] = [
  {
    key: 'essential',
    nome: 'Essential',
    preco: 109.99,
    descricao: 'Cortes ilimitados todo mês por um valor fixo. O jeito mais econômico de manter o visual sempre em dia.',
    beneficios: ['Corte ilimitado']
  },
  {
    key: 'premium',
    nome: 'Premium',
    preco: 149.99,
    descricao: 'Cabelo e barba sempre impecáveis: cortes e barbas ilimitados com toalha quente e navalha, sem custo extra por visita.',
    beneficios: ['Corte ilimitado', 'Barba ilimitada']
  },
  {
    key: 'exclusive',
    nome: 'Exclusive',
    preco: 199.99,
    descricao: 'A experiência completa: corte, barba, sobrancelha e penteado ilimitados. O pacote premium para quem não abre mão de nada.',
    beneficios: ['Corte ilimitado', 'Barba ilimitada', 'Sobrancelha ilimitada', 'Penteado ilimitado'],
    destaque: true
  }
];

export const formatPreco = (valor: number) => valor.toFixed(2).replace('.', ',');

export const formatBRL = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
