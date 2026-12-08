/**
 * 宣言的な設定画面を構築するためのスキーマ型定義
 *
 * 新しい設定項目を追加する場合は、適切な `kind` を選んで
 * `SettingSectionConfig.items` にエントリを足すだけで UI が統一される。
 */

export interface SettingChoiceOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

interface SettingItemBase {
  id: string;
  title: string;
  description?: string;
  disabled?: boolean;
  /** `false` を指定すると項目を非表示にできる（環境別・機能フラグ別の制御用） */
  visible?: boolean;
}

export interface SettingChoiceItem<T extends string = string>
  extends SettingItemBase {
  kind: 'choice';
  value: T;
  options: readonly SettingChoiceOption<T>[];
  onChange: (value: T) => void;
}

export interface SettingToggleItem extends SettingItemBase {
  kind: 'toggle';
  value: boolean;
  onChange: (value: boolean) => void;
}

export interface SettingNavigationItem extends SettingItemBase {
  kind: 'navigation';
  valueLabel?: string;
  onPress: () => void;
}

export interface SettingActionItem extends SettingItemBase {
  kind: 'action';
  actionLabel?: string;
  destructive?: boolean;
  onPress: () => void;
}

export interface SettingInfoItem extends SettingItemBase {
  kind: 'info';
  value: string;
  selectable?: boolean;
}

export type SettingItemConfig =
  | SettingChoiceItem<any>
  | SettingToggleItem
  | SettingNavigationItem
  | SettingActionItem
  | SettingInfoItem;

export interface SettingSectionConfig {
  id: string;
  title: string;
  description?: string;
  footer?: string;
  items: readonly SettingItemConfig[];
}
