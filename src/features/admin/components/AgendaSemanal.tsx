import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Agendamento, Profissional, Servico } from '../../../types.ts';
import { getLocalDateString } from '../../../lib/data-local.ts';

interface AgendaSemanalProps {
  agendamentos: Agendamento[];
  profissionais: Profissional[];
  servicos: Servico[];
  onSlotClick: (data: string, horario: string) => void;
  onAgendamentoClick: (agendamento: Agendamento) => void;
}

const HORA_INICIO = 7;    // 07:00
const HORA_FIM = 24;      // até 24:00
const MINUTOS_GRADE = HORA_FIM * 60 - HORA_INICIO * 60; // 1020 min
const PASSO_MIN = 15;     // horários de 15 em 15 min (como o AppBarber)

function addDays(d: Date, dias: number): Date {
  const n = new Date(d);
  n.setDate(n.getDate() + dias);
  return n;
}

const DIAS_PT_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const DIAS_PT = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

// Cores que alternam a cada agendamento (para diferenciar quando um termina e outro começa)
const CORES_BLOCO = [
  'border-l-primary bg-primary/30 text-primary',
  'border-l-purple-500 bg-purple-500/30 text-purple-700 dark:text-purple-300',
  'border-l-rose-500 bg-rose-500/30 text-rose-700 dark:text-rose-300',
  'border-l-emerald-500 bg-emerald-500/30 text-emerald-700 dark:text-emerald-300',
  'border-l-orange-500 bg-orange-500/30 text-orange-700 dark:text-orange-300',
  'border-l-sky-500 bg-sky-500/30 text-sky-700 dark:text-sky-300',
  'border-l-fuchsia-500 bg-fuchsia-500/30 text-fuchsia-700 dark:text-fuchsia-300'
];

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

// Fim do agendamento arredondado para cima até a próxima linha de 15min
function fimMinutoAgendamento(a: Agendamento): number {
  const s = timeToMinutes(a.inicio_em.split('T')[1]?.substring(0, 5) || '00:00');
  const fimRaw = a.fim_em ? timeToMinutes(a.fim_em.split('T')[1]?.substring(0, 5) || '00:00') : s + 30;
  return Math.ceil(fimRaw / PASSO_MIN) * PASSO_MIN;
}

function fmtHora(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export default function AgendaSemanal({
  agendamentos,
  profissionais,
  servicos,
  onSlotClick,
  onAgendamentoClick
}: AgendaSemanalProps) {
  const hoje = new Date();
  // Domingo da semana em exibição
  const [semanaInicio, setSemanaInicio] = useState<Date>(() => {
    const d = new Date(hoje);
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  });
  // Dia da semana (0=dom) selecionado dentro da semana
  const [diaSelecionado, setDiaSelecionado] = useState<number>(hoje.getDay());

  const ativos = profissionais.filter(p => p.ativo !== false);
  const colunas = ativos.length > 0 ? ativos : [];

  /*
    Um único template para o cabeçalho e o corpo da grade. A largura da coluna de
    horários vem de `--col-hora`, definida só no wrapper da grade: 44px no mobile
    (devolve espaço às colunas de agendamento) e 80px a partir de md. O fallback
    de 80px evita quebra caso a variável não chegue.
  */
  const templateColunas = `var(--col-hora, 80px) repeat(${colunas.length}, 1fr)`;

  const dias = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(semanaInicio, i));
  }, [semanaInicio]);

  const diaAtual: Date = dias[diaSelecionado];
  const dataAtual = getLocalDateString(diaAtual);

  // Estado da navegação: o dia aberto é hoje?
  const ehHojeSelecionado = dataAtual === getLocalDateString(hoje);
  // Rótulo do dia aberto, usado no card entre as setas
  const rotuloDia = `${DIAS_PT[diaAtual.getDay()]}, ${String(diaAtual.getDate()).padStart(2, '0')}/${String(diaAtual.getMonth() + 1).padStart(2, '0')}`;

  // Horários (a cada 15 min) — o dia escolhido determina quais blocos aparecem
  const slots = useMemo(() => {
    const out: number[] = [];
    for (let m = 0; m < MINUTOS_GRADE; m += PASSO_MIN) out.push(HORA_INICIO * 60 + m);
    return out;
  }, []);

  const onSlotClickWrapped = (min: number) => {
    onSlotClick(dataAtual, fmtHora(min));
  };

  // Atalho de volta para hoje: o card de estado entre as setas também executa esta ação.
  const irParaHoje = () => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    setSemanaInicio(d);
    setDiaSelecionado(new Date().getDay());
  };

  return (
    <div className="space-y-4">
      {/* Navegação da semana: as setas cercam o card que mostra o dia aberto */}
      <div className="flex items-center justify-center gap-2 px-2 md:px-0">
        <button
          type="button"
          onClick={() => setSemanaInicio(d => addDays(d, -7))}
          className="shrink-0 p-2 border border-border rounded-sm text-muted-foreground hover:text-foreground hover:bg-accent transition cursor-pointer"
          aria-label="Semana anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={irParaHoje}
          title="Voltar para hoje"
          aria-label={`${rotuloDia}, voltar para hoje`}
          className="min-w-0 flex-1 md:flex-none truncate px-3 py-2 border border-border rounded-sm text-[11px] sm:text-xs font-bold text-primary text-center tabular-nums hover:bg-accent transition cursor-pointer"
        >
          {ehHojeSelecionado && <span className="font-black">Hoje · </span>}
          <span className="text-muted-foreground">{rotuloDia}</span>
        </button>
        <button
          type="button"
          onClick={() => setSemanaInicio(d => addDays(d, 7))}
          className="shrink-0 p-2 border border-border rounded-sm text-muted-foreground hover:text-foreground hover:bg-accent transition cursor-pointer"
          aria-label="Próxima semana"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Seletor dos 7 dias da semana */}
      <div className="grid grid-cols-7 gap-1.5 px-2 md:px-0">
        {dias.map((dia, i) => {
          const isHoje = getLocalDateString(dia) === getLocalDateString(hoje);
          const isSelecionado = i === diaSelecionado;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setDiaSelecionado(i)}
              className={`px-2 py-2 border rounded-sm text-center transition cursor-pointer ${
                isSelecionado
                  ? 'bg-primary text-primary-foreground border-primary shadow-md'
                  : isHoje
                  ? 'bg-card border-primary/50 text-foreground hover:bg-accent'
                  : 'bg-card border-border text-muted-foreground hover:bg-accent'
              }`}
            >
              <span className="block text-[9px] uppercase tracking-wider font-bold">{DIAS_PT_SHORT[dia.getDay()]}</span>
              <span className="block text-sm font-black">{dia.getDate()}</span>
            </button>
          );
        })}
      </div>

      {colunas.length === 0 ? (
        <div className="py-16 text-center bg-card border border-dashed border-border rounded-sm mx-2 md:mx-0">
          <CalendarIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Cadastre um barbeiro em Equipe para visualizar a grade.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          {/*
            A grade vai de ponta a ponta no mobile: sem recuo à esquerda, para as
            linhas horizontais e o bloco colorido encostarem na borda da tela. Em
            md o <main> já aplica o p-8.
          */}
          <div className="w-full [--col-hora:44px] md:[--col-hora:80px]">
            {/* Cabeçalho: nomes dos barbeiros acima de cada coluna */}
            <div className="grid" style={{ gridTemplateColumns: templateColunas }}>
              <div className="border-b border-r border-border bg-card" />
              {colunas.map((p, ci) => (
                <div
                  key={p.id}
                  className={`border-b border-border bg-card px-2 py-2 text-center ${ci < colunas.length - 1 ? 'border-r' : 'md:border-r'}`}
                >
                  <span className="text-[11px] font-bold text-foreground truncate block">{p.nome}</span>
                </div>
              ))}
            </div>

            {/* Corpo da grade: horários à esquerda, colunas de barbeiro com slots e blocos */}
            {slots.map(min => (
              <div key={min} className="grid" style={{ gridTemplateColumns: templateColunas }}>
                <div className="border-b border-r border-border text-right pr-2 py-1">
                  <span className="text-[10px] text-muted-foreground font-semibold">{fmtHora(min)}</span>
                </div>
                {colunas.map((p, ci) => {
                  const agendamentosDoDia = agendamentos.filter(a =>
                    a.profissional_id === p.id
                    && a.inicio_em.split('T')[0] === dataAtual
                    && a.status !== 'cancelado'
                    && a.status !== 'faltou'
                  );
                  const corPorAgendamento = new Map<string, string>();
                  [...agendamentosDoDia]
                    .sort((a, b) => a.inicio_em.localeCompare(b.inicio_em))
                    .forEach((a, i) => corPorAgendamento.set(a.id, CORES_BLOCO[i % CORES_BLOCO.length]));

                  const cobrindo = agendamentosDoDia.find(a => {
                    const s = timeToMinutes(a.inicio_em.split('T')[1]?.substring(0, 5) || '00:00');
                    return s < min + PASSO_MIN && fimMinutoAgendamento(a) > min;
                  });
                  const ehInicio = cobrindo && timeToMinutes(cobrindo.inicio_em.split('T')[1]?.substring(0, 5) || '00:00') === min;
                  const ehUltimo = cobrindo && min + PASSO_MIN >= fimMinutoAgendamento(cobrindo);
                  const servNome = cobrindo ? (servicos.find(s => s.id === cobrindo.servico_id)?.nome || 'Serviço') : '';
                  const cor = cobrindo ? (corPorAgendamento.get(cobrindo.id) || CORES_BLOCO[0]) : '';
                  return (
                    <div
                      key={p.id}
                      className={`relative border-border min-h-[15px] transition ${ci < colunas.length - 1 ? 'border-r' : 'md:border-r'} ${cobrindo
                        ? `border-l-4 cursor-pointer ${cor} ${ehUltimo ? 'border-b border-border' : ''}`
                        : 'border-b border-border hover:bg-accent/40 cursor-pointer'}`}
                      onClick={() => cobrindo ? onAgendamentoClick(cobrindo) : onSlotClickWrapped(min)}
                      title={cobrindo ? `${cobrindo.nome_cliente} — ${servNome} (${cobrindo.inicio_em.split('T')[1]?.substring(0, 5)}h)` : undefined}
                    >
                      {ehInicio && (
                        <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 px-2 py-1 overflow-visible text-left">
                          <span className="block text-[10px] font-black break-words leading-tight">{cobrindo.nome_cliente}</span>
                          <span className="block text-[9px] break-words leading-tight opacity-80">
                            {cobrindo.inicio_em.split('T')[1]?.substring(0, 5)} · {servNome}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
