// server/data/seed/catalogo.ts
// Dados iniciais de catálogo/equipe usados quando db.json ainda não existe.

import type { Barbeiro, Servico, Produto, Cliente } from '../../../src/types.ts';

export const seedBarbeiros: Barbeiro[] = [
  {
    id: 'b-1',
    nome: 'Emerson Santiago',
    email: '78787878one@gmail.com',
    telefone: '(11) 98765-4321',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80',
    nome_barbearia: 'Detalhe Barbearia',
    bio: 'Especialista em cortes degradê modernos, barbas com toalha quente executadas na navalha tradicional, tratamentos pós-barba e design capilar personalizado.',
    slug: 'imperial',
    ativo: true,
    ultimo_acesso_em: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const seedServicos: Servico[] = [
  {
    id: 's-1',
    barbeiro_id: 'b-1',
    nome: 'Corte Premium',
    descricao: 'Corte moderno (degradê, social ou clássico), lavagem com shampoo refrescante, toalha aromática quente, massagem capilar e finalização com pomada matte de alta fixação.',
    preco: 60.00,
    duracao_minutos: 40,
    imagem_url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-2',
    barbeiro_id: 'b-1',
    nome: 'Barba Imperial',
    descricao: 'Barba alinhada com toalha de vapor quente para abertura dos poros, óleos essenciais de sândalo, barbear clássico com navalhete de aço e gel calmante pós-barba.',
    preco: 40.00,
    duracao_minutos: 30,
    imagem_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-3',
    barbeiro_id: 'b-1',
    nome: 'Combo Cabelo & Barba',
    descricao: 'O pacote completo da Detalhe Barbearia. Inclui o Corte Premium e a Barba Imperial para uma renovação visual completa com preço promocional.',
    preco: 90.00,
    duracao_minutos: 70,
    imagem_url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-4',
    barbeiro_id: 'b-1',
    nome: 'Sobrancelha Navalhada',
    descricao: 'Design e alinhamento de sobrancelhas com navalhete, trazendo simetria e limpeza para o visual facial.',
    preco: 20.00,
    duracao_minutos: 15,
    imagem_url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-5',
    barbeiro_id: 'b-1',
    nome: 'Pezinho Navalhado',
    descricao: 'Apenas os contornos elegantes e o acabamento rente do pé do cabelo na navalha tradicional e espuma suave.',
    preco: 15.00,
    duracao_minutos: 15,
    imagem_url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-6',
    barbeiro_id: 'b-1',
    nome: 'Pigmentação Premium (Barba ou Cabelo)',
    descricao: 'Uso de tinta de alta precisão e técnica para cobrir falhas e definir traços mais marcantes e duradouros.',
    preco: 35.00,
    duracao_minutos: 25,
    imagem_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 6,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-7',
    barbeiro_id: 'b-1',
    nome: 'Tratamento de Hidratação Mentolada',
    descricao: 'Creme condicionante refrescante e massagem capilar para revigorar as cutículas e acalmar o couro cabeludo.',
    preco: 25.00,
    duracao_minutos: 20,
    imagem_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 7,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-8',
    barbeiro_id: 'b-1',
    nome: 'Selagem / Progressiva Reconstrutora',
    descricao: 'Tratamento químico para alinhar as cutículas capilares, reduzir volume, trazendo praticidade diária.',
    preco: 80.00,
    duracao_minutos: 60,
    imagem_url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 8,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-9',
    barbeiro_id: 'b-1',
    nome: 'Barba Simples',
    descricao: 'Aparação rápida com máquina de acabamento e contorno preciso no barbeador elétrico para o dia a dia corrido.',
    preco: 30.00,
    duracao_minutos: 20,
    imagem_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 9,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 's-10',
    barbeiro_id: 'b-1',
    nome: 'Platinado Imperial / Nevou',
    descricao: 'Descoloração global profissional protegendo o couro cabeludo, seguida de matização para atingir o tom branco/platinado perfeito da moda.',
    preco: 100.00,
    duracao_minutos: 90,
    imagem_url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=500&auto=format&fit=crop&q=80',
    ativo: true,
    ordem: 10,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const seedProdutos: Produto[] = [
  {
    id: 'p-1',
    barbeiro_id: 'b-1',
    nome: 'Pomada Modeladora Matte Imperial',
    descricao: 'Pomada de fixação forte com acabamento dry/matte (seco). Excelente para penteados estruturados, topetes e texturizações que precisam durar o dia inteiro sem brilho excessivo. 120g.',
    preco: 45.00,
    imagem_url: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&auto=format&fit=crop&q=80',
    estoque: 15,
    ativo: true,
    ordem: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'p-2',
    barbeiro_id: 'b-1',
    nome: 'Óleo Nutritivo Premium 30ml',
    descricao: 'Enriquecido com óleos de argan, jojoba e sândalo. Hidrata profundamente os fios ásperos ou secos da barba, alivia coceiras na pele e deixa um aroma amadeirado clássico e agradável.',
    preco: 35.00,
    imagem_url: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=500&auto=format&fit=crop&q=80',
    estoque: 10,
    ativo: true,
    ordem: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'p-3',
    barbeiro_id: 'b-1',
    nome: 'Shampoo Ice Refresh Mentol',
    descricao: 'Shampoo para cabelos e barbas com efeito gelado instantâneo. Desobstrui os poros do couro cabeludo, reduz a oleosidade e previne descamações. Sensação de frescor duradouro. 250ml.',
    preco: 48.00,
    imagem_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&auto=format&fit=crop&q=80',
    estoque: 12,
    ativo: true,
    ordem: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const seedClientes: Cliente[] = [
  {
    id: 'c-1',
    barbeiro_id: 'b-1',
    nome: 'Marcos Almeida',
    telefone: '(11) 99999-1111',
    email: 'marcos@email.com',
    data_nascimento: '1992-04-12',
    observacoes: 'Gosta de corte com disfarçado (degradê) bem alto na lateral, mantendo o topo maior. Usa a pomada de efeito seco.',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'c-2',
    barbeiro_id: 'b-1',
    nome: 'André Santos',
    telefone: '(11) 98888-2222',
    email: 'andre@email.com',
    data_nascimento: '1985-09-24',
    observacoes: 'Pele muito sensível na região do pescoço, sempre utilizar óleo protetor e toalha bem quente antes do barbear. Gosta de barba espartana.',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'c-3',
    barbeiro_id: 'b-1',
    nome: 'Roberto Antunes',
    telefone: '(11) 97777-3333',
    email: 'roberto@email.com',
    data_nascimento: '1998-01-05',
    observacoes: 'Corte social clássico na tesoura. Alinha as sobrancelhas a cada 2 cortes.',
    ativo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];
