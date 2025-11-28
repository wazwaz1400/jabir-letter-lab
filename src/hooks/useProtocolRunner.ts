import { useState, useEffect, useCallback } from 'react';
import type { ProtocolProgress } from '@/types/api';

const PROTOCOL_STORAGE_KEY = 'jabir-active-protocol';

export function useProtocolRunner() {
  const [activeProtocol, setActiveProtocol] = useState<ProtocolProgress | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(PROTOCOL_STORAGE_KEY);
    if (stored) {
      try {
        setActiveProtocol(JSON.parse(stored));
      } catch {
        localStorage.removeItem(PROTOCOL_STORAGE_KEY);
      }
    }
  }, []);

  const startProtocol = useCallback((protocolId: string) => {
    const progress: ProtocolProgress = {
      protocolId,
      currentStepIndex: 0,
      completedSteps: [],
      startedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString()
    };
    setActiveProtocol(progress);
    localStorage.setItem(PROTOCOL_STORAGE_KEY, JSON.stringify(progress));
  }, []);

  const nextStep = useCallback(() => {
    if (!activeProtocol) return;
    
    const updated: ProtocolProgress = {
      ...activeProtocol,
      currentStepIndex: activeProtocol.currentStepIndex + 1,
      lastActiveAt: new Date().toISOString()
    };
    setActiveProtocol(updated);
    localStorage.setItem(PROTOCOL_STORAGE_KEY, JSON.stringify(updated));
  }, [activeProtocol]);

  const previousStep = useCallback(() => {
    if (!activeProtocol || activeProtocol.currentStepIndex === 0) return;
    
    const updated: ProtocolProgress = {
      ...activeProtocol,
      currentStepIndex: activeProtocol.currentStepIndex - 1,
      lastActiveAt: new Date().toISOString()
    };
    setActiveProtocol(updated);
    localStorage.setItem(PROTOCOL_STORAGE_KEY, JSON.stringify(updated));
  }, [activeProtocol]);

  const markStepComplete = useCallback((stepId: string) => {
    if (!activeProtocol) return;
    
    const completedSteps = activeProtocol.completedSteps.includes(stepId)
      ? activeProtocol.completedSteps
      : [...activeProtocol.completedSteps, stepId];
    
    const updated: ProtocolProgress = {
      ...activeProtocol,
      completedSteps,
      lastActiveAt: new Date().toISOString()
    };
    setActiveProtocol(updated);
    localStorage.setItem(PROTOCOL_STORAGE_KEY, JSON.stringify(updated));
  }, [activeProtocol]);

  const exitProtocol = useCallback(() => {
    setActiveProtocol(null);
    localStorage.removeItem(PROTOCOL_STORAGE_KEY);
  }, []);

  const goToStep = useCallback((stepIndex: number) => {
    if (!activeProtocol) return;
    
    const updated: ProtocolProgress = {
      ...activeProtocol,
      currentStepIndex: stepIndex,
      lastActiveAt: new Date().toISOString()
    };
    setActiveProtocol(updated);
    localStorage.setItem(PROTOCOL_STORAGE_KEY, JSON.stringify(updated));
  }, [activeProtocol]);

  return {
    activeProtocol,
    startProtocol,
    nextStep,
    previousStep,
    markStepComplete,
    exitProtocol,
    goToStep
  };
}
