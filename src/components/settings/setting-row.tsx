import { Host, Switch } from '@expo/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useBrewFeedback } from '@/hooks/use-brew-feedback';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

import type {
  SettingActionItem,
  SettingChoiceItem,
  SettingInfoItem,
  SettingItemConfig,
  SettingNavigationItem,
  SettingToggleItem,
} from './types';

export interface SettingRowProps {
  item: SettingItemConfig;
}

export function SettingRow({ item }: SettingRowProps) {
  switch (item.kind) {
    case 'choice':
      return <ChoiceSettingRow item={item} />;
    case 'toggle':
      return <ToggleSettingRow item={item} />;
    case 'navigation':
      return <NavigationSettingRow item={item} />;
    case 'action':
      return <ActionSettingRow item={item} />;
    case 'info':
      return <InfoSettingRow item={item} />;
  }
}

function ChoiceSettingRow({ item }: { item: SettingChoiceItem }) {
  const theme = useTheme();
  const feedback = useBrewFeedback();

  return (
    <View style={[styles.choiceContainer, item.disabled && styles.disabled]}>
      <View style={styles.textBlock}>
        <Text style={[styles.itemTitle, { color: theme.text }]}>
          {item.title}
        </Text>
        {item.description !== undefined && (
          <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        )}
      </View>

      <View accessibilityRole="radiogroup" style={styles.choiceRow}>
        {item.options.map((option) => {
          const selected = option.value === item.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled: item.disabled }}
              disabled={item.disabled}
              onPress={() => {
                if (option.value !== item.value) {
                  void feedback.onControlTap();
                  item.onChange(option.value);
                }
              }}
              style={({ pressed }) => [
                styles.choiceButton,
                {
                  backgroundColor: selected ? theme.accent : theme.background,
                  borderColor: selected ? theme.accent : theme.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <Text
                style={[
                  styles.choiceLabel,
                  { color: selected ? theme.onAccent : theme.text },
                ]}>
                {option.label}
              </Text>
              {option.description !== undefined && (
                <Text
                  style={[
                    styles.choiceSubLabel,
                    {
                      color: selected ? theme.onAccent : theme.textSecondary,
                    },
                  ]}>
                  {option.description}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ToggleSettingRow({ item }: { item: SettingToggleItem }) {
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const feedback = useBrewFeedback();

  return (
    <View style={[styles.inlineRow, item.disabled && styles.disabled]}>
      <View style={styles.textBlock}>
        <Text style={[styles.itemTitle, { color: theme.text }]}>
          {item.title}
        </Text>
        {item.description !== undefined && (
          <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        )}
      </View>

      <Host matchContents colorScheme={colorScheme} seedColor={theme.accent}>
        <Switch
          value={item.value}
          disabled={item.disabled}
          onValueChange={(next) => {
            void feedback.onControlTap();
            item.onChange(next);
          }}
        />
      </Host>
    </View>
  );
}

function NavigationSettingRow({ item }: { item: SettingNavigationItem }) {
  const theme = useTheme();
  const feedback = useBrewFeedback();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: item.disabled }}
      disabled={item.disabled}
      onPress={() => {
        void feedback.onControlTap();
        item.onPress();
      }}
      style={({ pressed }) => [
        styles.inlineRow,
        item.disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <View style={styles.textBlock}>
        <Text style={[styles.itemTitle, { color: theme.text }]}>
          {item.title}
        </Text>
        {item.description !== undefined && (
          <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        )}
      </View>

      <View style={styles.trailingMeta}>
        {item.valueLabel !== undefined && (
          <Text style={[styles.valueText, { color: theme.textSecondary }]}>
            {item.valueLabel}
          </Text>
        )}
        <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
      </View>
    </Pressable>
  );
}

function ActionSettingRow({ item }: { item: SettingActionItem }) {
  const theme = useTheme();
  const feedback = useBrewFeedback();
  const accentColor = item.destructive ? theme.danger : theme.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: item.disabled }}
      disabled={item.disabled}
      onPress={() => {
        void feedback.onControlTap();
        item.onPress();
      }}
      style={({ pressed }) => [
        styles.inlineRow,
        item.disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <View style={styles.textBlock}>
        <Text
          style={[
            styles.itemTitle,
            { color: item.destructive ? theme.danger : theme.text },
          ]}>
          {item.title}
        </Text>
        {item.description !== undefined && (
          <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        )}
      </View>

      {item.actionLabel !== undefined && (
        <Text style={[styles.actionLabel, { color: accentColor }]}>
          {item.actionLabel}
        </Text>
      )}
    </Pressable>
  );
}

function InfoSettingRow({ item }: { item: SettingInfoItem }) {
  const theme = useTheme();

  return (
    <View style={styles.inlineRow}>
      <View style={styles.textBlock}>
        <Text style={[styles.itemTitle, { color: theme.text }]}>
          {item.title}
        </Text>
        {item.description !== undefined && (
          <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
            {item.description}
          </Text>
        )}
      </View>

      <Text
        selectable={item.selectable ?? true}
        style={[styles.valueText, { color: theme.textSecondary }]}>
        {item.value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  choiceContainer: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  inlineRow: {
    minHeight: MinTouchTarget + 12,
    paddingVertical: 12,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemDescription: {
    fontSize: 12,
    lineHeight: 17,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingTop: 2,
  },
  choiceButton: {
    flex: 1,
    minHeight: MinTouchTarget,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  choiceLabel: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  choiceSubLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  trailingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  valueText: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  chevron: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 20,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.75,
  },
});
