import React, { useCallback, useEffect, useState } from 'react';
import type { DashboardStats } from '../../../types.ts';
import type { DashboardCardFilter, DashboardPeriod } from '../adminTypes.ts';
import { adminApi } from '../api.ts';

interface UseDashboardDataOptions {
  filtroProfissional: string;
}

export interface DashboardData {
  dashboardStats: DashboardStats | null;
  dashboardPeriod: DashboardPeriod;
  setDashboardPeriod: (period: DashboardPeriod) => void;
  dashboardCurrentPage: number;
  setDashboardCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  dashboardCardFilter: DashboardCardFilter;
  setDashboardCardFilter: React.Dispatch<React.SetStateAction<DashboardCardFilter>>;
  dashboardLogsPerPage: number;
  fetchDashboard: () => void;
}

/**
 * Dados do Balanço: stats do período selecionado e o filtro de barbeiro aplicado
 * à URL. O fetch roda quando a aba, o período ou o barbeiro mudam.
 */
export function useDashboardData({ filtroProfissional }: UseDashboardDataOptions): DashboardData {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [dashboardPeriod, setDashboardPeriod] = useState<DashboardPeriod>('today');
  const [dashboardCurrentPage, setDashboardCurrentPage] = useState(1);
  const dashboardLogsPerPage = 40;
  const [dashboardCardFilter, setDashboardCardFilter] = useState<DashboardCardFilter>(null);

  // Reset page on filter changes
  useEffect(() => {
    setDashboardCurrentPage(1);
  }, [dashboardCardFilter, dashboardPeriod]);

  // Sync Load Data Helpers
  // authedFetch injeta automaticamente o header Authorization com JWT do Supabase.
  const fetchDashboard = useCallback(() => {
    adminApi.dashboard(dashboardPeriod, filtroProfissional)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => setDashboardStats(data))
      .catch(err => console.error('Dashboard:', err));
  }, [dashboardPeriod, filtroProfissional]);

  return {
    dashboardStats,
    dashboardPeriod,
    setDashboardPeriod,
    dashboardCurrentPage,
    setDashboardCurrentPage,
    dashboardCardFilter,
    setDashboardCardFilter,
    dashboardLogsPerPage,
    fetchDashboard
  };
}
