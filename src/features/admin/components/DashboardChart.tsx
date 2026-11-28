import { formatBRL } from '../format.ts';
import { chaveDoWallClock, dataDoWallClock, horaDoWallClock } from '../../../lib/data-local.ts';
import type { DashboardStats } from '../../../types.ts';
import type { DashboardCardFilter } from '../adminTypes.ts';

interface DashboardChartProps {
  dashboardStats: DashboardStats;
  dashboardCardFilter: DashboardCardFilter;
}

export default function DashboardChart({ dashboardStats, dashboardCardFilter }: DashboardChartProps) {
  // Ordena pelo instante wall-clock gravado (não pelo fuso do navegador). No
  // modo "Hoje" as chaves são horas ("10:00") e continuam em ordem lexical.
  const chartData = [...dashboardStats.dailyChartData].sort((a, b) => {
    if (a.data.includes(':') && b.data.includes(':')) return a.data.localeCompare(b.data);
    return chaveDoWallClock(a.data) - chaveDoWallClock(b.data);
  });

  /* Graphic bars summary (Craftsmanship over Defaults: dynamic CSS pure widgets) */
  return (
              <div className="space-y-4">
                <h4 className="text-sm tracking-wide text-foreground font-semibold">
                  {dashboardCardFilter === 'receitas' && "Evolução do Faturamento Total (Cortes + Produtos)"}
                  {dashboardCardFilter === 'despesas' && "Evolução de Despesas Totais"}
                  {(dashboardCardFilter === null || dashboardCardFilter === 'lucro') && "Evolução de Lucro Líquido"}
                </h4>
                {chartData.length === 0 ? (
                  <div className="py-12 text-center bg-card border border-dashed border-border rounded-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Nenhum faturamento registrado no período de filtragem escolhendo esta data.</p>
                  </div>
                ) : (
                  (() => {
                    const showYellow = dashboardCardFilter === 'receitas';
                    const showRed = dashboardCardFilter === 'despesas';
                    const showGreen = dashboardCardFilter === null || 
                                      dashboardCardFilter === 'lucro';

                    const maxChartValue = Math.max(
                      ...chartData.map(d => {
                        if (showYellow) return Math.max(d.receitas, 10);
                        if (showRed) return Math.max(d.despesas, 10);
                        return Math.max(Math.abs(d.lucro), 10);
                      })
                    );

                    return (
                      <div className="border border-border p-6 rounded-sm bg-background space-y-4">
                        <div className="relative w-full h-56 flex flex-col overflow-hidden">
                          {/* Y-Axis Labels + Plot Area Layout */}
                          <div className="relative w-full h-48 flex">
                            {/* Y-Axis Labels Column */}
                            <div className="w-10 sm:w-12 h-full flex flex-col justify-between items-end pr-1 sm:pr-2 py-2 select-none text-[10px] sm:text-[11px] font-medium text-foreground/80 leading-none shrink-0">
                              {[1, 0.75, 0.5, 0.25, 0].map((ratio, idx) => {
                                const currentVal = ratio * maxChartValue;
                                return (
                                  <span key={idx} className="whitespace-nowrap">
                                    {ratio === 0 ? 'R$ 0' : formatBRL(currentVal).split(',')[0]}
                                  </span>
                                );
                              })}
                            </div>

                            {/* SVG Plot Graphic */}
                            <div className="relative flex-1 h-full min-w-0">
                              <svg viewBox="0 0 540 180" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                                <defs>
                                  <linearGradient id="yellow-glow" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#c5a059" stopOpacity="0.25" />
                                    <stop offset="100%" stopColor="#c5a059" stopOpacity="0.0" />
                                  </linearGradient>
                                  <linearGradient id="red-glow" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.15" />
                                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                                  </linearGradient>
                                  <linearGradient id="green-glow" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                                  </linearGradient>
                                </defs>

                                {/* Y-axis grid lines (Cartesian style) */}
                                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                                  const yPos = 170 - ratio * 150;
                                  return (
                                    <line 
                                      key={idx}
                                      x1="0" 
                                      y1={yPos} 
                                      x2="540" 
                                      y2={yPos} 
                                      stroke="rgba(197, 160, 89, 0.15)" 
                                      strokeDasharray="3,3" 
                                      strokeWidth="1" 
                                    />
                                  );
                                })}

                                {/* Axis baseline */}
                                <line x1="0" y1="170" x2="540" y2="170" stroke="rgba(197, 160, 89, 0.3)" strokeWidth="1" />

                                {/* Plot lines and area */}
                                {(() => {
                                  const availableWidth = 540;
                                  const len = chartData.length;

                                  const getX = (index: number) => len > 1 ? (index * (availableWidth / (len - 1))) : availableWidth / 2;
                                  const getY = (val: number) => {
                                    const ratio = Math.max(0, val) / maxChartValue;
                                    return 170 - (ratio * 150);
                                  };

                                  const yellowPoints = chartData.map((d, idx) => ({ x: getX(idx), y: getY(d.receitas), data: d }));
                                  const redPoints = chartData.map((d, idx) => ({ x: getX(idx), y: getY(d.despesas), data: d }));
                                  const greenPoints = chartData.map((d, idx) => ({ x: getX(idx), y: getY(d.lucro), data: d }));

                                  const yellowLinePath = yellowPoints.map((p, index) => `${index === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                                  const redLinePath = redPoints.map((p, index) => `${index === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                                  const greenLinePath = greenPoints.map((p, index) => `${index === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                                  const yellowAreaPath = yellowPoints.length > 0 ? `${yellowLinePath} L ${yellowPoints[yellowPoints.length - 1].x} 170 L ${yellowPoints[0].x} 170 Z` : '';
                                  const redAreaPath = redPoints.length > 0 ? `${redLinePath} L ${redPoints[redPoints.length - 1].x} 170 L ${redPoints[0].x} 170 Z` : '';
                                  const greenAreaPath = greenPoints.length > 0 ? `${greenLinePath} L ${greenPoints[greenPoints.length - 1].x} 170 L ${greenPoints[0].x} 170 Z` : '';

                                  const hoverReferencePoints = showYellow ? yellowPoints : (showRed ? redPoints : greenPoints);

                                  return (
                                    <>
                                      {/* Glowing bottom areas */}
                                      {showYellow && yellowAreaPath && (
                                        <path d={yellowAreaPath} fill="url(#yellow-glow)" className="transition-all duration-500" />
                                      )}
                                      {showRed && redAreaPath && (
                                        <path d={redAreaPath} fill="url(#red-glow)" className="transition-all duration-500" />
                                      )}
                                      {showGreen && greenAreaPath && (
                                        <path d={greenAreaPath} fill="url(#green-glow)" className="transition-all duration-500" />
                                      )}

                                      {/* Highlight Lines */}
                                      {showYellow && yellowLinePath && (
                                        <path 
                                          d={yellowLinePath} 
                                          fill="none" 
                                          stroke="#c5a059" 
                                          strokeWidth="2.5" 
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="transition-all duration-500 drop-shadow-[0_2px_4px_rgba(197,160,89,0.35)]"
                                        />
                                      )}
                                      {showRed && redLinePath && (
                                        <path 
                                          d={redLinePath} 
                                          fill="none" 
                                          stroke="#ef4444" 
                                          strokeWidth="2.5" 
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="transition-all duration-500 drop-shadow-[0_2px_4px_rgba(239,68,68,0.3)]"
                                        />
                                      )}
                                      {showGreen && greenLinePath && (
                                        <path 
                                          d={greenLinePath} 
                                          fill="none" 
                                          stroke="#10b981" 
                                          strokeWidth="2.5" 
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="transition-all duration-500 drop-shadow-[0_2px_4px_rgba(16,185,129,0.3)]"
                                        />
                                      )}

                                      {hoverReferencePoints.map((p, index) => {
                                        const dotY = showYellow ? getY(p.data.receitas) : (showRed ? getY(p.data.despesas) : getY(p.data.lucro));
                                        return (
                                          <g key={index} className="group cursor-pointer">
                                            <foreignObject
                                              x={Math.max(p.x - 75, 5)}
                                              y={Math.min(Math.max(dotY - 85, 5), 100)}
                                              width="150"
                                              height="85"
                                              className="opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 z-50 overflow-visible"
                                            >
                                              <div className="bg-background/95 border border-border text-muted-foreground text-xs p-1.5 rounded-sm shadow-2xl space-y-0.5 leading-tight select-none">
                                                <div className="font-bold text-foreground text-center border-b border-border pb-0.5 mb-1">
                                                  {p.data.data.includes(':') ? `Hoje, às ${horaDoWallClock(p.data.data)}` : dataDoWallClock(p.data.data)}
                                                </div>
                                                
                                                {showYellow && (
                                                  <div className="flex justify-between gap-2">
                                                    <span className="text-primary">Faturamento:</span>
                                                    <span className="font-bold text-primary">{formatBRL(p.data.receitas)}</span>
                                                  </div>
                                                )}
                                                {showRed && (
                                                  <div className="flex justify-between gap-2">
                                                    <span className="text-red-600 dark:text-red-400">Despesas:</span>
                                                    <span className="font-bold text-red-600 dark:text-red-400">{formatBRL(p.data.despesas)}</span>
                                                  </div>
                                                )}
                                                {showGreen && (
                                                  <div className="flex justify-between gap-1">
                                                    <span className="text-emerald-600 dark:text-emerald-400">Lucro Líquido:</span>
                                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatBRL(p.data.lucro)}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </foreignObject>
                                          </g>
                                        );
                                      })}
                                    </>
                                  );
                                })()}
                              </svg>
                            </div>
                          </div>

                          {/* X-Axis Labels Row (HTML Flex - Responsive step calculation for mobile) */}
                          <div className="w-full pl-10 sm:pl-12 flex justify-between items-center pt-2 text-[9px] sm:text-[11px] font-medium text-foreground/75 select-none overflow-hidden">
                            {(() => {
                              const totalItems = chartData.length;
                              // Em telas pequenas (mobile), pula rótulos se houver mais de 5 itens para não espremer
                              return chartData.map((d, index) => {
                                const rawLabel = d.data.includes(':') ? `${horaDoWallClock(d.data)}h` : dataDoWallClock(d.data).slice(0, 5);
                                const isMobileHide = totalItems > 6 && index % 2 !== 0 && index !== totalItems - 1;
                                return (
                                  <span 
                                    key={index} 
                                    className={`text-center transition-opacity ${isMobileHide ? 'hidden sm:inline-block' : 'inline-block'}`}
                                  >
                                    {rawLabel}
                                  </span>
                                );
                              });
                            })()}
                          </div>
                        </div>

                        {/* Compact descriptive chart legend */}
                        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 border-t border-border/60 text-xs text-muted-foreground select-none">
                          {showYellow && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                              <span>Faturamento (Cortes & Serviços)</span>
                            </div>
                          )}
                          {showRed && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                              <span>Despesas Totais</span>
                            </div>
                          )}
                          {showGreen && (
                            <div className="flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                              <span>Lucro Líquido</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
  );
}
