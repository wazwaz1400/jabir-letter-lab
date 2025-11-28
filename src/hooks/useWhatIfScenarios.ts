import { useKV } from '@github/spark/hooks';
import type { WhatIfScenario } from '@/lib/whatIfEngine';

export function useWhatIfScenarios() {
  const [scenarios, setScenarios] = useKV<WhatIfScenario[]>('what-if-scenarios', []);

  const addScenario = (scenario: WhatIfScenario) => {
    setScenarios(current => [scenario, ...(current || [])].slice(0, 100));
  };

  const deleteScenario = (id: string) => {
    setScenarios(current => (current || []).filter(s => s.id !== id));
  };

  const getScenario = (id: string) => {
    return (scenarios || []).find(s => s.id === id);
  };

  const getScenariosForRecord = (recordId: string) => {
    return (scenarios || []).filter(s => s.baseRecordId === recordId);
  };

  const updateScenarioNotes = (id: string, notes: string) => {
    setScenarios(current =>
      (current || []).map(s => (s.id === id ? { ...s, notes } : s))
    );
  };

  return {
    scenarios: scenarios || [],
    addScenario,
    deleteScenario,
    getScenario,
    getScenariosForRecord,
    updateScenarioNotes,
  };
}
