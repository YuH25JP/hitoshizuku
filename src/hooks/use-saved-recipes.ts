import type { TFunction } from 'i18next';
import { useCallback, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import type { BrewInput, BrewRecipe, TasteFeedback } from '@/core';
import i18n from '@/i18n';
import { getBrewMethodLabel, getRoastLevelLabel } from '@/i18n/core-labels';
import { appStorage } from '@/services/storage';

const SAVED_PRESETS_KEY = 'hitoshizuku:saved_presets:v1';
const BREW_HISTORY_KEY = 'hitoshizuku:brew_history:v1';

export interface SavedPreset {
  id: string;
  title: string;
  createdAt: string;
  input: BrewInput;
  recipe: BrewRecipe;
}

export interface BrewHistoryEntry {
  id: string;
  title: string;
  brewedAt: string;
  actualDurationSec: number;
  input: BrewInput;
  recipe: BrewRecipe;
  feedback?: TasteFeedback;
}

const EMPTY_PRESETS: SavedPreset[] = [];
const EMPTY_HISTORY: BrewHistoryEntry[] = [];

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function buildDefaultRecipeTitle(
  input: BrewInput,
  recipe: BrewRecipe,
  t: TFunction = i18n.t.bind(i18n),
): string {
  const method = getBrewMethodLabel(t, input.brewMethod);
  const roast = getRoastLevelLabel(t, input.roastLevel);
  return t('core.defaultRecipeTitle', {
    method,
    roast,
    beverageG: recipe.targetBeverageG,
  });
}

/**
 * お気に入りプリセットと抽出履歴をローカル永続化・購読するフック (MOBILE_SPEC.md §2.3, §3)
 */
export function useSavedRecipes() {
  const { t } = useTranslation();
  const presets = useSyncExternalStore(
    (cb) => appStorage.subscribe(SAVED_PRESETS_KEY, cb),
    () => appStorage.get<SavedPreset[]>(SAVED_PRESETS_KEY, EMPTY_PRESETS),
    () => EMPTY_PRESETS,
  );

  const history = useSyncExternalStore(
    (cb) => appStorage.subscribe(BREW_HISTORY_KEY, cb),
    () => appStorage.get<BrewHistoryEntry[]>(BREW_HISTORY_KEY, EMPTY_HISTORY),
    () => EMPTY_HISTORY,
  );

  const savePreset = useCallback(
    (params: { title?: string; input: BrewInput; recipe: BrewRecipe }): SavedPreset => {
      const trimmed = params.title?.trim();
      const entry: SavedPreset = {
        id: createId('preset'),
        title:
          trimmed && trimmed.length > 0
            ? trimmed
            : buildDefaultRecipeTitle(params.input, params.recipe, t),
        createdAt: new Date().toISOString(),
        input: params.input,
        recipe: params.recipe,
      };
      const current = appStorage.get<SavedPreset[]>(SAVED_PRESETS_KEY, EMPTY_PRESETS);
      appStorage.set(SAVED_PRESETS_KEY, [entry, ...current]);
      return entry;
    },
    [t],
  );

  const deletePreset = useCallback((id: string): void => {
    const current = appStorage.get<SavedPreset[]>(SAVED_PRESETS_KEY, EMPTY_PRESETS);
    appStorage.set(
      SAVED_PRESETS_KEY,
      current.filter((item) => item.id !== id),
    );
  }, []);

  const recordBrewHistory = useCallback(
    (params: {
      title?: string;
      input: BrewInput;
      recipe: BrewRecipe;
      actualDurationSec: number;
      feedback?: TasteFeedback;
    }): BrewHistoryEntry => {
      const entry: BrewHistoryEntry = {
        id: createId('brew'),
        title:
          params.title?.trim() ||
          buildDefaultRecipeTitle(params.input, params.recipe, t),
        brewedAt: new Date().toISOString(),
        actualDurationSec: params.actualDurationSec,
        input: params.input,
        recipe: params.recipe,
        feedback: params.feedback,
      };
      const current = appStorage.get<BrewHistoryEntry[]>(
        BREW_HISTORY_KEY,
        EMPTY_HISTORY,
      );
      // 直近100件まで保持
      appStorage.set(BREW_HISTORY_KEY, [entry, ...current].slice(0, 100));
      return entry;
    },
    [t],
  );

  const updateHistoryFeedback = useCallback(
    (id: string, feedback: TasteFeedback): void => {
      const current = appStorage.get<BrewHistoryEntry[]>(
        BREW_HISTORY_KEY,
        EMPTY_HISTORY,
      );
      appStorage.set(
        BREW_HISTORY_KEY,
        current.map((item) => (item.id === id ? { ...item, feedback } : item)),
      );
    },
    [],
  );

  const deleteHistoryEntry = useCallback((id: string): void => {
    const current = appStorage.get<BrewHistoryEntry[]>(
      BREW_HISTORY_KEY,
      EMPTY_HISTORY,
    );
    appStorage.set(
      BREW_HISTORY_KEY,
      current.filter((item) => item.id !== id),
    );
  }, []);

  return {
    presets,
    history,
    savePreset,
    deletePreset,
    recordBrewHistory,
    updateHistoryFeedback,
    deleteHistoryEntry,
  };
}
