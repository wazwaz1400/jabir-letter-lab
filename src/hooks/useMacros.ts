import { useKV } from '@github/spark/hooks';
import type { Macro, MacroExecution } from '@/lib/macroSystem';

export function useMacros() {
  const [macros, setMacros] = useKV<Macro[]>('macros', []);
  const [executions, setExecutions] = useKV<MacroExecution[]>('macro-executions', []);

  const addMacro = (macro: Macro) => {
    setMacros(current => [...(current || []), macro]);
  };

  const updateMacro = (id: string, updates: Partial<Macro>) => {
    setMacros(current =>
      (current || []).map(m => (m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m))
    );
  };

  const deleteMacro = (id: string) => {
    setMacros(current => (current || []).filter(m => m.id !== id));
  };

  const getMacro = (id: string) => {
    return (macros || []).find(m => m.id === id);
  };

  const incrementRunCount = (id: string) => {
    setMacros(current =>
      (current || []).map(m =>
        m.id === id
          ? { ...m, runCount: m.runCount + 1, lastRun: new Date().toISOString() }
          : m
      )
    );
  };

  const addExecution = (execution: MacroExecution) => {
    setExecutions(current => [execution, ...(current || [])].slice(0, 50));
  };

  const updateExecution = (id: string, updates: Partial<MacroExecution>) => {
    setExecutions(current =>
      (current || []).map(e => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const getExecutionsForMacro = (macroId: string) => {
    return (executions || []).filter(e => e.macroId === macroId);
  };

  return {
    macros: macros || [],
    executions: executions || [],
    addMacro,
    updateMacro,
    deleteMacro,
    getMacro,
    incrementRunCount,
    addExecution,
    updateExecution,
    getExecutionsForMacro,
  };
}
