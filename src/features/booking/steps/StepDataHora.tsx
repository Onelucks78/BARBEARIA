import React from 'react';
import { motion } from 'motion/react';
import { DAYS_SHORT, MONTHS_PT } from '../hooks/useCalendar.ts';

interface StepDataHoraProps {
  key?: string;
  selectedDate: string;
  onSelectDay: (day: number) => void;
  currentCalendarMonth: number;
  currentCalendarYear: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  isDateInPast: (day: number, month: number, year: number) => boolean;
  calendarCells: (number | null)[];
}

export default function StepDataHora({
  selectedDate,
  onSelectDay,
  currentCalendarMonth,
  currentCalendarYear,
  onPrevMonth,
  onNextMonth,
  isDateInPast,
  calendarCells
}: StepDataHoraProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <div>
        <p className="text-xs text-slate-500 mb-3 text-left">Escolha seu dia</p>
        {/* Dynamically expand to full-width of the wizard card with negative margin */}
        <div className="bg-slate-50/80 border-y border-slate-200 -mx-3 xs:-mx-5 sm:-mx-6 px-3 xs:px-5 sm:px-6 py-4 md:py-6 space-y-4 shadow-inner w-auto">
          {/* Calendar Month Selector Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={onPrevMonth}
              className="p-2 rounded-md hover:bg-accent border border-slate-200 hover:border-slate-200 hover:text-primary transition-all text-slate-500 cursor-pointer text-xs font-bold"
              title="Mês Anterior"
            >
              &larr;
            </button>
            <span className="text-sm text-primary font-semibold tracking-wide text-gold-glow">
              {MONTHS_PT[currentCalendarMonth]} {currentCalendarYear}
            </span>
            <button
              type="button"
              onClick={onNextMonth}
              className="p-2 rounded-md hover:bg-accent border border-slate-200 hover:border-slate-200 hover:text-primary transition-all text-slate-500 cursor-pointer text-xs font-bold"
              title="Próximo Mês"
            >
              &rarr;
            </button>
          </div>

          {/* Days of the Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-sans text-xs font-bold tracking-widest uppercase text-slate-500">
            {DAYS_SHORT.map((day, idx) => (
              <div key={idx} className="py-1">{day}</div>
            ))}
          </div>

          {/* Calendar Grid Cells with proportional wide sizing instead of aspect-square */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {calendarCells.map((cell, idx) => {
              if (cell === null) {
                return <div key={`empty-${idx}`} />;
              }
              
              const isPast = isDateInPast(cell, currentCalendarMonth, currentCalendarYear);
              
              // Construct date string YYYY-MM-DD
              const cellDateStr = `${currentCalendarYear}-${String(currentCalendarMonth + 1).padStart(2, '0')}-${String(cell).padStart(2, '0')}`;
              const isSelected = selectedDate === cellDateStr;
              
              const today = new Date();
              const isToday = today.getDate() === cell && 
                              today.getMonth() === currentCalendarMonth && 
                              today.getFullYear() === currentCalendarYear;

              return (
                <button
                  key={`day-${cell}`}
                  type="button"
                  disabled={isPast}
                  onClick={() => onSelectDay(cell)}
                  className={`w-full py-3 md:py-5 text-xs font-sans rounded-md transition-all flex flex-col items-center justify-center relative cursor-pointer group/day ${
                    isSelected
                      ? 'bg-primary/15 border border-primary shadow-md shadow-primary/20 scale-105 z-10'
                      : isPast
                        ? 'text-slate-400 font-normal line-through opacity-50 cursor-not-allowed'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200'
                  }`}
                >
                  <span>{cell}</span>
                  {isToday && !isSelected && (
                    <span className="absolute bottom-1.5 w-1.5 h-1.5 bg-primary rounded-full animate-ping" />
                  )}
                </button>
              );
            })}
          </div>
        </div>


      </div>



    </motion.div>
  );
}
