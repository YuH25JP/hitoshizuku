import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { SettingRow } from './setting-row';
import type { SettingSectionConfig } from './types';

export interface SettingSectionProps {
  section: SettingSectionConfig;
}

export function SettingSection({ section }: SettingSectionProps) {
  const theme = useTheme();
  const visibleItems = section.items.filter((item) => item.visible !== false);

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
          {section.title}
        </Text>
        {section.description !== undefined && (
          <Text
            style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            {section.description}
          </Text>
        )}
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}>
        {visibleItems.map((item, index) => (
          <Fragment key={item.id}>
            {index > 0 && (
              <View
                style={[styles.separator, { backgroundColor: theme.border }]}
              />
            )}
            <SettingRow item={item} />
          </Fragment>
        ))}
      </View>

      {section.footer !== undefined && (
        <Text style={[styles.footer, { color: theme.textSecondary }]}>
          {section.footer}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
  header: {
    paddingHorizontal: Spacing.one,
    gap: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  sectionDescription: {
    fontSize: 12,
    lineHeight: 17,
  },
  card: {
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1,
    overflow: 'hidden',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: Spacing.three,
  },
  footer: {
    paddingHorizontal: Spacing.one,
    fontSize: 12,
    lineHeight: 17,
  },
});
