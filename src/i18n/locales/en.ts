import type { TranslationResources } from './ja';

export const en: TranslationResources = {
  app: {
    name: 'Hitoshizuku',
    webBrand: 'Hitoshizuku — Coffee Brew',
  },
  tabs: {
    recipe: 'Recipe',
    history: 'Saved & Log',
    settings: 'Settings',
  },
  navigation: {
    brewTitle: 'Brew Guide & Timer',
  },
  common: {
    reset: 'Reset',
    save: 'Save',
    delete: 'Delete',
    gramsUnit: 'g',
    celsiusUnit: '°C',
  },
  core: {
    brewMethod: {
      v60: 'HARIO V60',
      wave: 'Kalita Wave',
      french_press: 'French Press',
      aeropress: 'AeroPress',
    },
    roastLevel: {
      light: 'Light',
      medium_light: 'Medium-Light',
      medium: 'Medium',
      medium_dark: 'Medium-Dark',
      dark: 'Dark',
    },
    strengthLevel: {
      level1: 'Light (Clean)',
      level2: 'Balanced (Standard)',
      level3: 'Rich (Strong)',
    },
    process: {
      washed: 'Washed',
      natural: 'Natural',
      honey: 'Honey',
      anaerobic: 'Anaerobic',
    },
    waterHardness: {
      soft: 'Soft',
      medium: 'Medium',
      hard: 'Hard',
    },
    grinderModel: {
      generic: 'Not specified (Micron guide)',
      comandante_c40: 'Comandante C40',
      timemore_c2: 'TIMEMORE C2 / C3',
      '1zpresso_k_ultra': '1Zpresso K-Ultra',
    },
    grindProfile: {
      fine: 'Fine',
      medium_fine: 'Medium-Fine',
      medium: 'Medium',
      medium_coarse: 'Medium-Coarse',
      coarse_to_medium_coarse: 'Medium-Coarse to Coarse (4:6 Method)',
      coarse: 'Coarse',
    },
    pourNote: {
      bloom_and_flavor_base: 'Bloom: build aroma and acidity base',
      bloom_fresh_beans:
        'Bloom: build aroma and acidity base (+5s degas for fresh beans)',
      acidity_sweetness_balance:
        'Adjust acidity & sweetness balance (first 40% complete)',
      strength_body_control: 'Control strength and body (remaining 60%)',
      immersion_pour: 'Pour water, stir, and start immersion',
      steep_and_press: 'After steeping, press slowly',
      french_press_steep:
        'Pour remaining water, place lid, and plunge slowly at 4:00',
      aeropress_press:
        'Pour remaining water, stir gently, and press for 30s from 1:30',
    },
    grinderClicks: {
      range: '{{min}}–{{max}} clicks',
      dial: 'Dial ~{{dial}} (~{{clicks}} clicks)',
    },
    defaultRecipeTitle: '{{method}} · {{roast}} ({{beverageG}}g)',
  },
  recipeBuilder: {
    subtitleDefault: '4:6 & mass-balance brew calculator tailored to your beans',
    subtitleLoaded: 'Loaded: {{title}}',
    resetToDefault: 'Reset',
    openTimerCta: 'Open Brew Timer with This Recipe',
    saveCardTitle: 'Save as Favorite Recipe',
    savedNotice: 'Saved "{{title}}"',
  },
  recipeForm: {
    brewMethod: 'Brew Method',
    targetBeverage: 'Target Yield',
    targetBeverageValue: '{{grams}} g ({{cups}})',
    approxCups: '~{{count}} cups',
    roastLevel: 'Roast Level',
    roastMin: 'Light',
    roastMid: 'Medium',
    roastMax: 'Dark',
    tasteBalance: 'Taste Balance (Acidity ↔ Sweetness)',
    tasteBalanceValue: '{{label}} ({{value}})',
    tasteBalanceLabels: {
      acidity: 'Bright / Acidic',
      slightlyAcidity: 'Slightly Acidic',
      balanced: 'Balanced',
      slightlySweet: 'Slightly Sweet',
      sweetBody: 'Sweet / Full',
    },
    tasteMin: 'Acidity',
    tasteMid: 'Balanced',
    tasteMax: 'Sweetness',
    strength: 'Strength & Body',
    strengthMin: 'Light',
    strengthMid: 'Balanced',
    strengthMax: 'Rich',
    advancedOpen: '▲ Hide Advanced (Process, Grinder, Water, Roast Age)',
    advancedClosed: '▼ Advanced Options (Process, Grinder, Water, Roast Age)',
    process: 'Process',
    grinderModel: 'Grinder',
    waterHardness: 'Water Hardness',
    daysSinceRoast: 'Days Since Roast',
    daysSinceRoastValue: 'Day {{count}}',
    daysMin: '1d (Fresh)',
    daysMid: '14d',
    daysMax: '60d (Aged)',
  },
  recipeSummary: {
    title: 'Calculated Recipe',
    brewRatio: 'Ratio 1 : {{ratio}}',
    coffeeDose: 'Coffee Dose',
    totalWater: 'Total Water',
    waterTemp: 'Water Temp',
    estimatedTime: 'Target Time',
    grindGuide: 'Grind Size',
    grindValue: '{{label}} (~{{micron}} μm)',
    grinderDial: 'Grinder Setting',
    designTarget: 'Design Target',
    designTargetValue: 'Yield {{beverageG}}g / EY {{ey}}% / TDS {{tds}}%',
  },
  pourStepList: {
    title: 'Pour Schedule ({{count}} Pours)',
    stepBadge: 'Pour {{step}}',
    startTime: '{{time}}–',
    totalWater: 'Total {{grams}} g',
    addWaterDetail: '(+{{addG}}g / ~{{durationSec}}s)',
  },
  brew: {
    summaryMethodDefault: '{{method}} · {{roast}}',
    summaryNumbers: 'Dose {{dose}}g / Water {{water}}g / {{temp}}°C',
    notificationsLabel: 'Alerts',
    completedMessage:
      'Automatically saved to brew history. Add taste feedback to tune your next brew.',
    recordTasteCta: 'Log Taste in History',
  },
  timerDisplay: {
    statusReady: 'Ready (Tap Start for Pour 1)',
    statusCompleted: 'Brew Complete! Remove the dripper',
    statusPaused: 'Paused',
    statusPouring: 'Pour Now (~{{seconds}}s left)',
    statusWaiting: 'Drawdown / Waiting',
    stepCounter: 'STEP {{current}} / {{total}}',
    scaleTargetCaption: 'Target Scale Weight',
    currentPourPill: 'This Pour +{{grams}} g',
    nextCheckpointLabel: 'Next Pour In',
    remainingToFinishLabel: 'Time Left',
    elapsedLabel: 'Elapsed / Target',
    nextStepPreview:
      'Next: Pour {{step}} ({{startTime}}–) +{{addG}}g → {{totalG}}g',
    finalStepHint: 'Final step. Aim to finish drawdown around {{totalTime}}.',
  },
  timerControls: {
    start: 'Start Brew',
    pause: 'Pause',
    resume: 'Resume Brew',
    restart: 'Start Again',
    previousStep: '◀ Prev',
    nextStep: 'Skip ▶',
    reset: 'Reset',
  },
  history: {
    title: 'Saved & Brew Log',
    presetsTab: 'Saved ({{count}})',
    historyTab: 'History ({{count}})',
    emptyPresetsTitle: 'No saved recipes yet',
    emptyPresetsSub:
      'Save your favorite brew setups from the bottom of the Recipe screen.',
    emptyHistoryTitle: 'No brew history yet',
    emptyHistorySub:
      'Completed brews from the timer are automatically recorded here.',
    presetSpecs:
      'Dose {{dose}}g / Water {{water}}g / {{temp}}°C / {{steps}} pours ({{time}})',
    historySpecs:
      'Dose {{dose}}g / Water {{water}}g / {{temp}}°C / Actual {{time}}',
    brewNow: 'Brew Now',
    brewAgain: 'Brew Again',
    openRecipe: 'Open Setup',
    applyFeedbackAndOpen: 'Tune & Open',
    feedbackLabel: 'Taste Feedback:',
    tunedTitleSuffix: '{{title}} (Tuned)',
    feedback: {
      too_sour: 'Too Sour',
      too_weak: 'Too Weak',
      balanced: 'Balanced',
      too_strong: 'Too Strong',
      too_bitter: 'Too Bitter',
    },
  },
  settings: {
    title: 'Settings',
    subtitle: 'Customize appearance and app behavior',
    sections: {
      appearance: {
        title: 'Appearance & Display',
        footer: 'Active theme: {{theme}} / Language: {{language}}',
      },
      timerNotifications: {
        title: 'Timer Notifications',
        footer:
          'Sound mixes with audio playing in other apps without pausing it. No sound will play while your device is in silent mode.',
      },
      appInfo: {
        title: 'About',
      },
    },
    theme: {
      title: 'Theme Mode',
      description:
        'Choose between light mode, dark mode, or follow your device setting.',
      options: {
        system: { label: 'System', description: 'Match device' },
        light: { label: 'Light', description: 'Light appearance' },
        dark: { label: 'Dark', description: 'Dark appearance' },
      },
      resolved: {
        light: 'Light',
        dark: 'Dark',
      },
    },
    language: {
      title: 'Language',
      description:
        'Switch the app display language. Changes take effect immediately.',
      options: {
        system: { label: 'System', description: 'Match device' },
        ja: { label: '日本語', description: 'Japanese' },
        en: { label: 'English', description: 'English' },
      },
      resolved: {
        ja: '日本語',
        en: 'English',
      },
    },
    timerHaptics: {
      title: 'Haptics',
      description: 'Vibrate when a pour starts, transitions, or finishes.',
    },
    timerSound: {
      title: 'Sound',
      description:
        'Play a gentle chime when a pour starts, transitions, or finishes.',
    },
    appName: 'App Name',
    version: 'Version',
    resetSettings: {
      title: 'Reset Settings to Defaults',
      description: 'Restore all app settings to their default values.',
      actionLabel: 'Reset',
    },
  },
};
