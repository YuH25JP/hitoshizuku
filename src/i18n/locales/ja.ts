export const ja = {
  app: {
    name: 'ひとしずく',
    webBrand: 'ひとしずく — Coffee Brew',
  },
  tabs: {
    recipe: 'レシピ作成',
    history: '保存・履歴',
    settings: '設定',
  },
  navigation: {
    brewTitle: '抽出ガイド・タイマー',
  },
  common: {
    reset: 'リセット',
    save: '保存',
    delete: '削除',
    gramsUnit: 'g',
    celsiusUnit: '℃',
  },
  core: {
    brewMethod: {
      v60: 'HARIO V60',
      wave: 'Kalita Wave',
      french_press: 'フレンチプレス',
      aeropress: 'エアロプレス',
    },
    roastLevel: {
      light: '浅煎り',
      medium_light: '中浅煎り',
      medium: '中煎り',
      medium_dark: '中深煎り',
      dark: '深煎り',
    },
    strengthLevel: {
      level1: 'すっきり（薄め）',
      level2: 'バランス（標準）',
      level3: 'リッチ（濃いめ）',
    },
    process: {
      washed: 'ウォッシュド',
      natural: 'ナチュラル',
      honey: 'ハニー',
      anaerobic: 'アナエロビック',
    },
    waterHardness: {
      soft: '軟水',
      medium: '中硬水',
      hard: '硬水',
    },
    grinderModel: {
      generic: '指定なし（粒度目安）',
      comandante_c40: 'Comandante C40',
      timemore_c2: 'TIMEMORE C2 / C3',
      '1zpresso_k_ultra': '1Zpresso K-Ultra',
    },
    grindProfile: {
      fine: '細挽き',
      medium_fine: '中細挽き',
      medium: '中挽き',
      medium_coarse: '中粗挽き',
      coarse_to_medium_coarse: '中粗挽き〜粗挽き（4:6落ち切り）',
      coarse: '粗挽き',
    },
    pourNote: {
      bloom_and_flavor_base: '蒸らし・香気と酸味の土台づくり',
      bloom_fresh_beans: '蒸らし・香気と酸味の土台づくり（新鮮豆のため蒸らし+5秒）',
      acidity_sweetness_balance: '酸味と甘味のバランス決定（前半40%完了）',
      strength_body_control: '濃度とボディの調整（後半60%）',
      immersion_pour: '湯を注いで撹拌・浸漬開始',
      steep_and_press: '浸漬完了後にゆっくりプレス',
      french_press_steep: '残り湯を注いで蓋をし、4:00でゆっくりプランジャーを下ろす',
      aeropress_press: '残り湯を注いで軽く撹拌し、1:30から30秒かけてプレス',
    },
    grinderClicks: {
      range: '{{min}}〜{{max}} clicks',
      dial: 'ダイヤル約 {{dial}}（約 {{clicks}} clicks）',
    },
    defaultRecipeTitle: '{{method}}・{{roast}} ({{beverageG}}g)',
  },
  recipeBuilder: {
    subtitleDefault: '豆と好みに合わせた4:6・質量保存レシピ算出',
    subtitleLoaded: '読込中: {{title}}',
    resetToDefault: '初期値に戻す',
    openTimerCta: 'このレシピで抽出タイマーを開く',
    saveCardTitle: 'お気に入りレシピとして保存',
    savedNotice: '「{{title}}」を保存しました',
  },
  recipeForm: {
    brewMethod: '抽出器具',
    targetBeverage: '仕上がり量',
    targetBeverageValue: '{{grams}} g（{{cups}}）',
    approxCups: '約{{count}}杯',
    roastLevel: '焙煎度',
    roastMin: '浅煎り',
    roastMid: '中煎り',
    roastMax: '深煎り',
    tasteBalance: '味のバランス（酸味 ↔ 甘味）',
    tasteBalanceValue: '{{label}} ({{value}})',
    tasteBalanceLabels: {
      acidity: '酸味',
      slightlyAcidity: 'やや酸味',
      balanced: '標準',
      slightlySweet: 'やや甘味',
      sweetBody: '甘味・コク',
    },
    tasteMin: '酸味',
    tasteMid: '標準',
    tasteMax: '甘味・コク',
    strength: '濃さ・ボディ',
    strengthMin: 'すっきり',
    strengthMid: 'バランス',
    strengthMax: 'リッチ',
    advancedOpen: '▲ 詳細条件（精製・ミル・水質・経過日数）を閉じる',
    advancedClosed: '▼ 詳細条件（精製・ミル・水質・経過日数）を設定',
    process: '精製方法',
    grinderModel: 'ミル機種',
    waterHardness: '水質',
    daysSinceRoast: '焙煎後の経過日数',
    daysSinceRoastValue: '{{count}} 日目',
    daysMin: '1日（新鮮）',
    daysMid: '14日',
    daysMax: '60日（エイジング）',
  },
  recipeSummary: {
    title: '算出レシピ',
    brewRatio: '湯粉比 1 : {{ratio}}',
    coffeeDose: 'コーヒー粉量',
    totalWater: '総投入湯量',
    waterTemp: '推奨湯温',
    estimatedTime: '目標完了時間',
    grindGuide: '挽き目目安',
    grindValue: '{{label}}（約 {{micron}} μm）',
    grinderDial: 'ミル目盛り',
    designTarget: '設計ターゲット',
    designTargetValue: '仕上がり {{beverageG}}g / 収率 {{ey}}% / TDS {{tds}}%',
  },
  pourStepList: {
    title: '注湯スケジュール（全 {{count}} 投）',
    stepBadge: '{{step}}投目',
    startTime: '{{time}}〜',
    totalWater: '計 {{grams}} g',
    addWaterDetail: '（+{{addG}}g / 約{{durationSec}}秒）',
  },
  brew: {
    summaryMethodDefault: '{{method}}・{{roast}}',
    summaryNumbers: '粉 {{dose}}g / 総湯量 {{water}}g / {{temp}}℃',
    notificationsLabel: '通知',
    completedMessage:
      '抽出履歴に自動記録しました。味の感想を残すと次回のレシピ補正に使えます。',
    recordTasteCta: '抽出履歴で味を記録する',
  },
  timerDisplay: {
    statusReady: '準備完了（スタートで1投目開始）',
    statusCompleted: '抽出完了！ドリッパーを外してください',
    statusPaused: '一時停止中',
    statusPouring: '今すぐ注湯（目安あと {{seconds}} 秒）',
    statusWaiting: '落ち切り・浸透待機中',
    stepCounter: 'STEP {{current}} / {{total}}',
    scaleTargetCaption: 'スケール目標累計湯量',
    currentPourPill: '今回の注湯 +{{grams}} g',
    nextCheckpointLabel: '次の注湯まで',
    remainingToFinishLabel: '完了まで残り',
    elapsedLabel: '全体経過 / 目安',
    nextStepPreview:
      '次: {{step}}投目（{{startTime}}〜） +{{addG}}g → 計 {{totalG}}g',
    finalStepHint:
      '最終ステップです。{{totalTime}} を目安に落とし切ります。',
  },
  timerControls: {
    start: '抽出スタート',
    pause: '一時停止',
    resume: '抽出を再開',
    restart: 'もう一度スタート',
    previousStep: '◀ 前ステップ',
    nextStep: '次へスキップ ▶',
    reset: 'リセット',
  },
  history: {
    title: '保存・抽出履歴',
    presetsTab: '保存レシピ（{{count}}）',
    historyTab: '抽出履歴（{{count}}）',
    emptyPresetsTitle: '保存されたレシピはまだありません',
    emptyPresetsSub:
      '「レシピ作成」画面の下部からお気に入りの抽出条件を保存できます。',
    emptyHistoryTitle: '抽出履歴はまだありません',
    emptyHistorySub:
      '抽出タイマーでコーヒーを淹れると自動的に履歴へ記録できます。',
    presetSpecs:
      '粉 {{dose}}g / 湯 {{water}}g / {{temp}}℃ / {{steps}}投（{{time}}）',
    historySpecs:
      '粉 {{dose}}g / 湯 {{water}}g / {{temp}}℃ / 実時間 {{time}}',
    brewNow: 'すぐ抽出',
    brewAgain: 'もう一度淹れる',
    openRecipe: '条件を開く',
    applyFeedbackAndOpen: '味を補正して開く',
    feedbackLabel: '味のフィードバック:',
    tunedTitleSuffix: '{{title}}（味補正）',
    feedback: {
      too_sour: '酸っぱい',
      too_weak: '薄い',
      balanced: 'ちょうど良い',
      too_strong: '濃い',
      too_bitter: '苦い',
    },
  },
  settings: {
    title: '設定',
    subtitle: '表示やアプリの動作をカスタマイズできます',
    sections: {
      appearance: {
        title: '表示・外観',
        footer: '適用テーマ: {{theme}} / 表示言語: {{language}}',
      },
      timerNotifications: {
        title: 'タイマー通知',
        footer:
          'サウンドは他のアプリで再生中の音楽を止めずに重ねて鳴ります。端末がマナーモードのときは無音になります。',
      },
      appInfo: {
        title: 'アプリについて',
      },
    },
    theme: {
      title: 'テーマモード',
      description:
        'ライトモード・ダークモードの切り替え、または端末設定への追従を選べます。',
      options: {
        system: { label: 'システム', description: '端末に合わせる' },
        light: { label: 'ライト', description: '明るい表示' },
        dark: { label: 'ダーク', description: '暗い表示' },
      },
      resolved: {
        light: 'ライトモード',
        dark: 'ダークモード',
      },
    },
    language: {
      title: '表示言語',
      description:
        'アプリの表示言語を切り替えます。変更するとすぐに反映されます。',
      options: {
        system: { label: 'システム', description: '端末に合わせる' },
        ja: { label: '日本語', description: 'Japanese' },
        en: { label: 'English', description: '英語' },
      },
      resolved: {
        ja: '日本語',
        en: 'English',
      },
    },
    timerHaptics: {
      title: '振動通知',
      description:
        '注湯の開始・切り替え・完了時にバイブレーションでお知らせします。',
    },
    timerSound: {
      title: 'サウンド通知',
      description:
        '注湯の開始・切り替え・完了時に軽いチャイム音でお知らせします。',
    },
    appName: 'アプリ名',
    version: 'バージョン',
    resetSettings: {
      title: '設定を初期値に戻す',
      description: 'すべてのアプリ設定をデフォルト状態にリセットします。',
      actionLabel: 'リセット',
    },
  },
} as const;

type DeepStringRecord<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepStringRecord<T[K]>;
};

export type TranslationResources = DeepStringRecord<typeof ja>;
