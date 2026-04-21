import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Tower } from '../data/mockData';
import {
  addTower as addTowerRecord,
  deleteTower as deleteTowerRecord,
  getTowers,
  updateTower as updateTowerRecord
} from '../data/towerService';

interface TowersContextType {
  towers: Tower[];
  loading: boolean;
  error: string | null;
  refreshTowers: () => Promise<void>;
  addTower: (tower: Omit<Tower, 'id'>) => Promise<Tower>;
  updateTower: (tower: Tower) => Promise<Tower>;
  deleteTower: (id: string) => Promise<void>;
}

const TowersContext = createContext<TowersContextType | undefined>(undefined);

export function TowersProvider({ children }: { children: React.ReactNode }) {
  const [towers, setTowers] = useState<Tower[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTowers = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getTowers();
      setTowers(data);
    } catch {
      setError('Unable to load tower data from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshTowers();
  }, []);

  const value = useMemo<TowersContextType>(() => ({
    towers,
    loading,
    error,
    refreshTowers,
    addTower: async (tower) => {
      const createdTower = await addTowerRecord(tower);
      setTowers((current) => [...current, createdTower].sort((a, b) => a.name.localeCompare(b.name)));
      return createdTower;
    },
    updateTower: async (tower) => {
      const updatedTower = await updateTowerRecord(tower);
      setTowers((current) => current.map((item) => item.id === updatedTower.id ? updatedTower : item));
      return updatedTower;
    },
    deleteTower: async (id) => {
      await deleteTowerRecord(id);
      setTowers((current) => current.filter((tower) => tower.id !== id));
    }
  }), [towers, loading, error]);

  return (
    <TowersContext.Provider value={value}>
      {children}
    </TowersContext.Provider>
  );
}

export function useTowers() {
  const context = useContext(TowersContext);

  if (context === undefined) {
    throw new Error('useTowers must be used within a TowersProvider');
  }

  return context;
}
