import { createContext, useContext, useMemo, useState } from "react";
import { Outlet } from "react-router-dom";
import type { HasilAsesmen } from "../../lib/api";

type AssessmentContextValue = {
  answers: Record<string, Record<string, number>>;
  results: Record<string, HasilAsesmen>;
  setAnswer: (categoryId: string, questionCode: string, value: number) => void;
  setResult: (categoryId: string, result: HasilAsesmen) => void;
  clearAssessment: (categoryId: string) => void;
};

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

export function AssessmentFlow() {
  const [answers, setAnswers] = useState<Record<string, Record<string, number>>>({});
  const [results, setResults] = useState<Record<string, HasilAsesmen>>({});

  const value = useMemo<AssessmentContextValue>(
    () => ({
      answers,
      results,
      setAnswer: (categoryId, questionCode, score) => {
        setAnswers((current) => ({
          ...current,
          [categoryId]: { ...current[categoryId], [questionCode]: score },
        }));
        setResults((current) => {
          const next = { ...current };
          delete next[categoryId];
          return next;
        });
      },
      setResult: (categoryId, result) =>
        setResults((current) => ({ ...current, [categoryId]: result })),
      clearAssessment: (categoryId) => {
        setAnswers((current) => {
          const next = { ...current };
          delete next[categoryId];
          return next;
        });
        setResults((current) => {
          const next = { ...current };
          delete next[categoryId];
          return next;
        });
      },
    }),
    [answers, results],
  );

  return (
    <AssessmentContext.Provider value={value}>
      <Outlet />
    </AssessmentContext.Provider>
  );
}

export function useAssessmentFlow() {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error("useAssessmentFlow harus digunakan di dalam AssessmentFlow.");
  }
  return context;
}
