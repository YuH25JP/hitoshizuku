import React, { createContext, useCallback, useMemo, useState } from 'react';

import {
  calculateBrewRecipe,
  DEFAULT_BREW_INPUT,
  type BrewInput,
  type BrewRecipe,
} from '@/core';

export interface BrewSessionContextValue {
  input: BrewInput;
  recipe: BrewRecipe;
  activeTitle: string | undefined;
  updateInput: (patch: Partial<BrewInput>) => void;
  replaceInput: (nextInput: BrewInput, title?: string) => void;
  resetInput: () => void;
}

const BrewSessionContext = createContext<BrewSessionContextValue | null>(null);

export function BrewSessionProvider({ children }: { children: React.ReactNode }) {
  const [input, setInput] = useState<BrewInput>(DEFAULT_BREW_INPUT);
  const [activeTitle, setActiveTitle] = useState<string | undefined>(undefined);

  const recipe = useMemo(() => calculateBrewRecipe(input), [input]);

  const updateInput = useCallback((patch: Partial<BrewInput>) => {
    setActiveTitle(undefined);
    setInput((prev) => ({ ...prev, ...patch }));
  }, []);

  const replaceInput = useCallback((nextInput: BrewInput, title?: string) => {
    setActiveTitle(title);
    setInput(nextInput);
  }, []);

  const resetInput = useCallback(() => {
    setActiveTitle(undefined);
    setInput(DEFAULT_BREW_INPUT);
  }, []);

  const value = useMemo<BrewSessionContextValue>(
    () => ({
      input,
      recipe,
      activeTitle,
      updateInput,
      replaceInput,
      resetInput,
    }),
    [activeTitle, input, recipe, replaceInput, resetInput, updateInput],
  );

  return (
    <BrewSessionContext value={value}>
      {children}
    </BrewSessionContext>
  );
}

export function useBrewSession(): BrewSessionContextValue {
  const ctx = React.use(BrewSessionContext);
  if (ctx === null) {
    throw new Error('useBrewSession must be used within a BrewSessionProvider');
  }
  return ctx;
}
