import { Clock, Sparkles, Trash2 } from 'lucide-react';
import { getDayName } from '../format.ts';
import type { Profissional } from '../../../types.ts';
import type { Configuracoes, ConfiguracoesFormState } from '../hooks/useConfiguracoesData.ts';

interface ConfiguracoesTabProps {
  configuracoes: Configuracoes | null;
  profissionais: Profissional[];
  submitting: boolean;
  configForm: ConfiguracoesFormState;
}

export default function ConfiguracoesTab({
  configuracoes,
  profissionais,
  submitting,
  configForm
}: ConfiguracoesTabProps) {
  const {
    newBlock,
    setNewBlock,
    defaultIntervalStart,
    setDefaultIntervalStart,
    defaultIntervalEnd,
    setDefaultIntervalEnd,
    batchStart,
    setBatchStart,
    batchEnd,
    setBatchEnd,
    selectedConfigProfissionalId,
    setSelectedConfigProfissionalId,
    handleUpdateExpediente,
    handleApplyDefaultInterval,
    handleSaveBlock,
    handleDeleteBlock
  } = configForm;

  if (!configuracoes) return null;

  return (
            <div className="space-y-8">
              <div>
                <h2 className="font-normal text-2xl text-foreground tracking-tight">Configuração de Horários & Expediente</h2>
                <p className="text-muted-foreground text-xs mt-1">Ajuste expediente diário, configure horários de almoço, impeça marcações em feriados ou janelas privadas</p>
              </div>

              {/* Seleção de Profissional (se houver equipe) */}
              {profissionais.length > 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-card border border-border rounded-xl shadow-sm">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Escala por Profissional</h4>
                    <p className="text-xs text-muted-foreground">Escolha qual barbeiro deseja visualizar e editar o horário de funcionamento:</p>
                  </div>
                  <select
                    value={selectedConfigProfissionalId}
                    onChange={(e) => setSelectedConfigProfissionalId(e.target.value)}
                    className="bg-background border border-border rounded-lg px-3 py-2 text-xs font-bold text-foreground focus:border-primary focus:outline-none min-w-[200px]"
                  >
                    <option value="all">Todos os Barbeiros (Geral)</option>
                    {profissionais.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} {p.ativo ? '' : '(Inativo)'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Card - Definir Horário Geral em Lote */}
              <div className="p-5 bg-card border border-border rounded-xl space-y-4 shadow-sm">
                <div className="space-y-1">
                  <h4 className="text-sm tracking-wide text-foreground font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" /> Definir Horário Padrão (Abertura, Fechamento e Almoço)
                  </h4>
                  <p className="text-muted-foreground text-xs text-left">
                    Configure os horários de funcionamento personalizados (ex: 08:00 às 20:00) e aplique instantaneamente a todos os dias da semana:
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="space-y-1 text-left">
                    <span className="text-xs text-muted-foreground block font-bold uppercase tracking-wider">Abertura:</span>
                    <input 
                      type="time" 
                      value={batchStart}
                      onChange={(e) => setBatchStart(e.target.value)}
                      className="bg-background border border-border p-2 px-3 rounded-lg w-full text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 text-left">
                    <span className="text-xs text-muted-foreground block font-bold uppercase tracking-wider">Fechamento:</span>
                    <input 
                      type="time" 
                      value={batchEnd}
                      onChange={(e) => setBatchEnd(e.target.value)}
                      className="bg-background border border-border p-2 px-3 rounded-lg w-full text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 text-left">
                    <span className="text-xs text-muted-foreground block font-bold uppercase tracking-wider">Início Almoço:</span>
                    <input 
                      type="time" 
                      value={defaultIntervalStart}
                      onChange={(e) => setDefaultIntervalStart(e.target.value)}
                      className="bg-background border border-border p-2 px-3 rounded-lg w-full text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1 text-left">
                    <span className="text-xs text-muted-foreground block font-bold uppercase tracking-wider">Fim Almoço:</span>
                    <input 
                      type="time" 
                      value={defaultIntervalEnd}
                      onChange={(e) => setDefaultIntervalEnd(e.target.value)}
                      className="bg-background border border-border p-2 px-3 rounded-lg w-full text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleApplyDefaultInterval}
                    className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-xl shadow-md transition cursor-pointer text-gold-glow"
                  >
                    Aplicar em Todos os Dias da Semana
                  </button>
                </div>
              </div>

              {/* Expedientes grid configuration */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="text-sm tracking-wide text-foreground font-semibold">
                    Escala de Funcionamento Semanal (Personalizada por Dia)
                  </h4>
                  {configuracoes.expedientes.find(e => e.dia_semana === 1) && (
                    <button
                      type="button"
                      onClick={() => {
                        const seg = configuracoes.expedientes.find(e => e.dia_semana === 1);
                        if (!seg) return;
                        const uteis = configuracoes.expedientes.filter(e => e.dia_semana >= 1 && e.dia_semana <= 5);
                        uteis.forEach(u => {
                          handleUpdateExpediente(u.id, {
                            hora_inicio: seg.hora_inicio,
                            hora_fim: seg.hora_fim,
                            intervalo_inicio: seg.intervalo_inicio,
                            intervalo_fim: seg.intervalo_fim,
                            ativo: seg.ativo
                          });
                        });
                      }}
                      className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Replicar Segunda (Seg-Sex)
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 gap-3.5">
                  {configuracoes.expedientes
                    .filter(ex => selectedConfigProfissionalId === 'all' || !ex.profissional_id || ex.profissional_id === selectedConfigProfissionalId)
                    .map((ex) => {
                      const prof = profissionais.find(p => p.id === ex.profissional_id);
                      return (
                        <div 
                          key={ex.id} 
                          className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all shadow-sm ${
                            ex.ativo ? 'border-border bg-card' : 'border-border/60 bg-muted/30 opacity-70'
                          }`}
                        >
                          {/* Name and active switch toggle button */}
                          <div className="flex justify-between items-center md:block min-w-[140px]">
                            <div>
                              <span className="font-sans font-bold text-foreground text-sm block">
                                {getDayName(ex.dia_semana)}
                              </span>
                              {prof && selectedConfigProfissionalId === 'all' && (
                                <span className="text-[10px] text-primary font-bold block mt-0.5">
                                  {prof.nome}
                                </span>
                              )}
                            </div>
                            
                            <button
                              type="button"
                              onClick={() => handleUpdateExpediente(ex.id, { ativo: !ex.ativo })}
                              className={`mt-2 p-1.5 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider border transition cursor-pointer ${
                                ex.ativo 
                                  ? 'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20' 
                                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {ex.ativo ? 'Aberto (Ativo)' : 'Fechado (Folga)'}
                            </button>
                          </div>

                          {/* Config shifts values form with native time inputs */}
                          {ex.ativo && (
                            <div className="flex-1 max-w-xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              <div className="space-y-1">
                                <span className="text-[11px] text-muted-foreground block font-bold uppercase tracking-wider">Abertura:</span>
                                <input 
                                  type="time" 
                                  defaultValue={ex.hora_inicio} 
                                  onBlur={(e) => {
                                    if (e.target.value && e.target.value !== ex.hora_inicio) {
                                      handleUpdateExpediente(ex.id, { hora_inicio: e.target.value });
                                    }
                                  }}
                                  className="bg-background border border-border p-2 px-2.5 rounded-lg w-full font-bold text-foreground focus:border-primary focus:outline-none text-xs"
                                />
                              </div>

                              <div className="space-y-1">
                                <span className="text-[11px] text-muted-foreground block font-bold uppercase tracking-wider">Fechamento:</span>
                                <input 
                                  type="time" 
                                  defaultValue={ex.hora_fim} 
                                  onBlur={(e) => {
                                    if (e.target.value && e.target.value !== ex.hora_fim) {
                                      handleUpdateExpediente(ex.id, { hora_fim: e.target.value });
                                    }
                                  }}
                                  className="bg-background border border-border p-2 px-2.5 rounded-lg w-full font-bold text-foreground focus:border-primary focus:outline-none text-xs"
                                />
                              </div>

                              <div className="space-y-1">
                                <span className="text-[11px] text-muted-foreground block font-bold uppercase tracking-wider">Almoço Início:</span>
                                <input 
                                  type="time" 
                                  defaultValue={ex.intervalo_inicio || ''} 
                                  onBlur={(e) => {
                                    const val = e.target.value || null;
                                    if (val !== ex.intervalo_inicio) {
                                      handleUpdateExpediente(ex.id, { intervalo_inicio: val });
                                    }
                                  }}
                                  className="bg-background border border-border p-2 px-2.5 rounded-lg w-full font-bold text-foreground focus:border-primary focus:outline-none text-xs"
                                />
                              </div>

                              <div className="space-y-1">
                                <span className="text-[11px] text-muted-foreground block font-bold uppercase tracking-wider">Almoço Fim:</span>
                                <input 
                                  type="time" 
                                  defaultValue={ex.intervalo_fim || ''} 
                                  onBlur={(e) => {
                                    const val = e.target.value || null;
                                    if (val !== ex.intervalo_fim) {
                                      handleUpdateExpediente(ex.id, { intervalo_fim: val });
                                    }
                                  }}
                                  className="bg-background border border-border p-2 px-2.5 rounded-lg w-full font-bold text-foreground focus:border-primary focus:outline-none text-xs"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>


              {/* Block day or hour form */}
              <div className="space-y-6 pt-6 border-t border-border">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Block Creator Form */}
                  <div className="space-y-4">
                    <h4 className="text-sm tracking-wide text-foreground font-semibold">Novo Bloqueio de Grade</h4>
                     
                    <form onSubmit={handleSaveBlock} className="bg-card p-5 border border-border rounded-sm text-xs space-y-3.5">
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Qual Data de bloqueio?</label>
                        <input
                          type="date"
                          required
                          value={newBlock.data}
                          onChange={(e) => setNewBlock({ ...newBlock, data: e.target.value })}
                          className="w-full bg-background border border-border rounded-sm px-3 py-2 text-muted-foreground focus:text-foreground focus:border-primary"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Bloqueio para quem?</label>
                        <select
                          value={newBlock.profissional_id}
                          onChange={(e) => setNewBlock({ ...newBlock, profissional_id: e.target.value })}
                          className="w-full bg-background border border-border rounded-sm px-3 py-2 text-foreground font-semibold focus:border-primary focus:outline-none cursor-pointer"
                        >
                          <option value="">Toda a barbearia (feriado) — fecha o dia para todos</option>
                          {profissionais.filter(p => p.ativo !== false).map(p => (
                            <option key={p.id} value={p.id}>Folga de {p.nome} — bloqueia só a agenda dele</option>
                          ))}
                        </select>
                        <p className="text-[10.5px] text-muted-foreground leading-snug">
                          Sem barbeiro selecionado o bloqueio vale para a barbearia inteira. Escolha um barbeiro para registrar folga pessoal sem fechar o dia para os outros.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Hora Início:</label>
                          <input
                            type="text"
                            placeholder="Ex: 14:00"
                            value={newBlock.hora_inicio}
                            onChange={(e) => setNewBlock({ ...newBlock, hora_inicio: e.target.value })}
                            className="w-full bg-background border border-border rounded-sm p-2 text-center text-foreground focus:border-primary"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Hora Fim:</label>
                          <input
                            type="text"
                            placeholder="Ex: 17:00"
                            value={newBlock.hora_fim}
                            onChange={(e) => setNewBlock({ ...newBlock, hora_fim: e.target.value })}
                            className="w-full bg-background border border-border rounded-sm p-2 text-center text-foreground focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">Motivo do bloqueio:</label>
                        <input
                          type="text"
                          required
                          value={newBlock.motivo}
                          onChange={(e) => setNewBlock({ ...newBlock, motivo: e.target.value })}
                          placeholder="Ex: Feriado municipal, viagem ou folga pessoal"
                          className="w-full bg-background border border-border rounded-sm p-2 text-foreground placeholder:text-muted-foreground focus:border-primary"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full bg-primary border border-primary text-black font-semibold uppercase tracking-wider py-2.5 rounded-sm transition font-bold text-xs cursor-pointer"
                        >
                          Confirmar Bloqueio
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Block list active details */}
                  <div className="space-y-4">
                    <h4 className="text-sm tracking-wide text-foreground font-semibold">Bloqueios Cadastrados</h4>
                    
                    {configuracoes.bloqueios.length === 0 ? (
                      <div className="p-8 text-center bg-card rounded-sm border border-border">
                        <p className="text-muted-foreground uppercase tracking-wider text-xs">Nenhum bloqueio programado na agenda.</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                        {configuracoes.bloqueios.map(b => (
                          <div key={b.id} className="p-3 border border-border rounded-sm bg-card flex justify-between items-center gap-3">
                            <div>
                              <p className="font-bold text-foreground text-xs">
                                {b.data.split('-').reverse().join('/')} {b.hora_inicio && b.hora_fim ? `• ${b.hora_inicio}h às ${b.hora_fim}h` : '• Integral'}
                              </p>
                              <p className="text-primary font-medium text-[10.5px] mt-0.5">Motivo: {b.motivo}</p>
                              <p className="text-muted-foreground text-[10px] mt-0.5">
                                {b.profissional_id
                                  ? `Folga de ${profissionais.find(p => p.id === b.profissional_id)?.nome ?? 'barbeiro removido'}`
                                  : 'Toda a barbearia (feriado)'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteBlock(b.id)}
                              className="text-muted-foreground hover:text-red-600 dark:text-red-400 transition"
                              title="Remover Bloqueio"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>
  );
}
