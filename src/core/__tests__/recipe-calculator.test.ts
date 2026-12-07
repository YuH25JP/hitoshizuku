import { describe, expect, it } from '@jest/globals';

import {
  applyTasteFeedback,
  calculateBrewRecipe,
  celsiusToFahrenheit,
  gramsToOunces,
} from '../recipe-calculator';
import type { BrewInput, BrewMethod, RoastLevel } from '../types';

describe('calculateBrewRecipe (SPEC.md 統合算出)', () => {
  const baseInput: BrewInput = {
    brewMethod: 'v60',
    servings: 2,
    servingSizeG: 150,
    roastLevel: 'medium_light',
    tasteBalance: 0.0,
    strengthLevel: 2,
  };

  it('必須入力のみから一貫した抽出レシピを算出する', () => {
    const recipe = calculateBrewRecipe(baseInput);

    expect(recipe.targetBeverageG).toBe(300);
    expect(recipe.coffeeDoseG).toBeGreaterThan(18);
    expect(recipe.coffeeDoseG).toBeLessThan(23);
    expect(recipe.totalWaterG).toBeGreaterThan(recipe.targetBeverageG);
    expect(recipe.waterTempC).toBe(91);
    expect(recipe.grindSetting.profile).toBe('coarse_to_medium_coarse');
    expect(recipe.pouringSchedule).toHaveLength(4);

    const sumSteps = recipe.pouringSchedule.reduce(
      (acc, s) => acc + s.addWaterG,
      0,
    );
    expect(sumSteps).toBe(recipe.totalWaterG);
  });

  it('浅煎りから深煎りになるにつれ湯温が下がり、挽き目粒度が粗め方向へシフトする (SPEC.md §4.4.3)', () => {
    const roasts: RoastLevel[] = [
      'light',
      'medium_light',
      'medium',
      'medium_dark',
      'dark',
    ];
    const recipes = roasts.map((roastLevel) =>
      calculateBrewRecipe({ ...baseInput, roastLevel }),
    );

    for (let i = 1; i < recipes.length; i += 1) {
      expect(recipes[i].waterTempC).toBeLessThanOrEqual(recipes[i - 1].waterTempC);
      expect(recipes[i].grindSetting.micronEstimate).toBeGreaterThan(
        recipes[i - 1].grindSetting.micronEstimate,
      );
    }
  });

  it('全抽出器具 (v60, wave, french_press, aeropress) で総湯量とステップ合計が一致する', () => {
    const methods: BrewMethod[] = ['v60', 'wave', 'french_press', 'aeropress'];

    for (const brewMethod of methods) {
      const recipe = calculateBrewRecipe({
        ...baseInput,
        brewMethod,
        grinderModel: 'comandante_c40',
      });

      const sumSteps = recipe.pouringSchedule.reduce(
        (acc, s) => acc + s.addWaterG,
        0,
      );
      expect(sumSteps).toBe(recipe.totalWaterG);
      expect(recipe.grindSetting.grinderClicks).toContain('clicks');
    }
  });

  it('単位変換と抽出後フィードバック補正ヘルパーが純粋関数として動作する (SPEC.md §5)', () => {
    expect(gramsToOunces(28.35)).toBe(1);
    expect(celsiusToFahrenheit(90)).toBe(194);

    const sweeter = applyTasteFeedback(baseInput, 'too_sour');
    expect(sweeter.tasteBalance).toBe(0.25);

    const stronger = applyTasteFeedback(baseInput, 'too_weak');
    expect(stronger.strengthLevel).toBe(3);
  });
});
