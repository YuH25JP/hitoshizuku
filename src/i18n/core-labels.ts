import type { TFunction } from 'i18next';

import type {
  BrewMethod,
  CoffeeProcess,
  GrinderModel,
  GrindProfile,
  GrindSetting,
  PourStep,
  RoastLevel,
  StrengthLevel,
  WaterHardnessType,
} from '@/core';

export function getBrewMethodLabel(t: TFunction, method: BrewMethod): string {
  return t(`core.brewMethod.${method}`);
}

export function getRoastLevelLabel(t: TFunction, roast: RoastLevel): string {
  return t(`core.roastLevel.${roast}`);
}

export function getStrengthLevelLabel(
  t: TFunction,
  strength: StrengthLevel,
): string {
  return t(`core.strengthLevel.level${strength}`);
}

export function getProcessLabel(t: TFunction, process: CoffeeProcess): string {
  return t(`core.process.${process}`);
}

export function getWaterHardnessLabel(
  t: TFunction,
  water: WaterHardnessType,
): string {
  return t(`core.waterHardness.${water}`);
}

export function getGrinderModelLabel(
  t: TFunction,
  grinder: GrinderModel,
): string {
  return t(`core.grinderModel.${grinder}`);
}

export function getGrindProfileLabel(
  t: TFunction,
  profile: GrindProfile,
): string {
  return t(`core.grindProfile.${profile}`);
}

export function getPourStepNote(t: TFunction, step: PourStep): string {
  const key = step.noteKey ?? step.role;
  return t(`core.pourNote.${key}`);
}

export function formatGrinderClicks(
  t: TFunction,
  grindSetting: GrindSetting,
): string | undefined {
  const spec = grindSetting.grinderClicksSpec;
  if (spec) {
    if (spec.kind === 'range') {
      return t('core.grinderClicks.range', {
        min: spec.min,
        max: spec.max,
      });
    }
    return t('core.grinderClicks.dial', {
      dial: spec.dial,
      clicks: spec.clicks,
    });
  }
  return grindSetting.grinderClicks;
}
