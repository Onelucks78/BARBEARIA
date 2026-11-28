import { useEffect, useState } from 'react';

export const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const DAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/**
 * Navegação e grade do calendário do passo de data.
 */
export function useCalendar(selectedDate: string, setSelectedDate: (date: string) => void) {
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState<number>(new Date().getMonth());
  const [currentCalendarYear, setCurrentCalendarYear] = useState<number>(new Date().getFullYear());

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay(); // 0 is Sunday, 6 is Saturday
  };

  const handlePrevMonth = () => {
    const today = new Date();
    const minMonth = today.getMonth();
    const minYear = today.getFullYear();
    
    if (currentCalendarYear > minYear || (currentCalendarYear === minYear && currentCalendarMonth > minMonth)) {
      if (currentCalendarMonth === 0) {
        setCurrentCalendarMonth(11);
        setCurrentCalendarYear(prev => prev - 1);
      } else {
        setCurrentCalendarMonth(prev => prev - 1);
      }
    }
  };

  const handleNextMonth = () => {
    if (currentCalendarMonth === 11) {
      setCurrentCalendarMonth(0);
      setCurrentCalendarYear(prev => prev + 1);
    } else {
      setCurrentCalendarMonth(prev => prev + 1);
    }
  };

  const isDateInPast = (day: number, month: number, year: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateToCheck = new Date(year, month, day);
    return dateToCheck < today;
  };

  const handleSelectDay = (day: number) => {
    const yyyy = currentCalendarYear;
    const mm = String(currentCalendarMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  };

  // Generate calendar grid structure dynamically
  const firstDayIndex = getFirstDayOfMonth(currentCalendarMonth, currentCalendarYear);
  const totalDays = getDaysInMonth(currentCalendarMonth, currentCalendarYear);
  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    calendarCells.push(d);
  }

  // Sync calendar picker month view
  useEffect(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        if (y !== currentCalendarYear || m !== currentCalendarMonth) {
          setCurrentCalendarMonth(m);
          setCurrentCalendarYear(y);
        }
      }
    }
  }, [selectedDate]);

  return {
    currentCalendarMonth,
    currentCalendarYear,
    handlePrevMonth,
    handleNextMonth,
    isDateInPast,
    handleSelectDay,
    calendarCells
  };
}
