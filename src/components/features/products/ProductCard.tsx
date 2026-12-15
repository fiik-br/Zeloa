import { StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import type { Product } from '@/db/repositories/product-repository';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';
import { formatDayMonth, parseLocalDateKey } from '@/utils/date';
import { expiryStatus, daysUntilExpiry } from '@/utils/product-expiry';

export interface ProductCardProps {
  product: Product;
  todayKey: string;
  onEdit: (product: Product) => void;
  onToggleArchived: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function categoryLabel(category: Product['category']): string {
  const t = strings.produtos;
  switch (category) {
    case 'cleanser':
      return t.categoryCleanser;
    case 'toner':
      return t.categoryToner;
    case 'serum':
      return t.categorySerum;
    case 'moisturizer':
      return t.categoryMoisturizer;
    case 'sunscreen':
      return t.categorySunscreen;
    case 'acne_treatment':
      return t.categoryAcneTreatment;
    case 'exfoliant':
      return t.categoryExfoliant;
    case 'mask':
      return t.categoryMask;
    case 'shampoo':
      return t.categoryShampoo;
    case 'conditioner':
      return t.categoryConditioner;
    case 'finisher':
      return t.categoryFinisher;
    default:
      return t.categoryOther;
  }
}

export function ProductCard({
  product,
  todayKey,
  onEdit,
  onToggleArchived,
  onDelete,
}: ProductCardProps) {
  const { colors } = useTheme();
  const t = strings.produtos;
  const expiry = product.expiresAt;
  const status = expiryStatus(expiry, todayKey);
  const days = daysUntilExpiry(expiry, todayKey);

  const badgeLabel =
    status === 'expired'
      ? t.expired
      : status === 'soon'
        ? t.expiresSoon
        : status === 'ok'
          ? expiry
            ? formatDayMonth(parseLocalDateKey(expiry))
            : t.noExpiry
          : t.noExpiry;

  const badgeColor =
    status === 'expired'
      ? colors.errorText
      : status === 'soon'
        ? colors.warningText
        : colors.textMuted;

  const remaining =
    days === null ? null : days < 0 ? null : t.expiresInDays.replace('{days}', String(days));

  return (
    <Card
      style={styles.card}
      accessibilityLabel={product.name}
      testID={`product-card-${product.id}`}
    >
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text numberOfLines={2} style={[styles.name, { color: colors.text }]}>
            {product.name}
          </Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {[product.brand.trim() || null, categoryLabel(product.category)]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            {
              borderColor: badgeColor,
              backgroundColor:
                status === 'expired'
                  ? colors.errorText + '14'
                  : status === 'soon'
                    ? colors.warningText + '14'
                    : 'transparent',
            },
          ]}
        >
          <Text style={[styles.badgeLabel, { color: badgeColor }]}>{badgeLabel}</Text>
        </View>
      </View>

      {remaining ? (
        <Text style={[styles.meta, { color: colors.textMuted }]}>{remaining}</Text>
      ) : null}
      {product.activeIngredients.length > 0 ? (
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {product.activeIngredients.join(', ')}
        </Text>
      ) : null}
      {product.notes ? (
        <Text numberOfLines={3} style={[styles.notes, { color: colors.textMuted }]}>
          {product.notes}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Button label={strings.produtos.edit} variant="outline" onPress={() => onEdit(product)} />
        <Button
          label={product.archived ? t.unarchive : t.archive}
          variant="outline"
          onPress={() => onToggleArchived(product)}
        />
        <Button label={t.delete} variant="danger" onPress={() => onDelete(product)} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  titleBlock: { flex: 1, gap: 2 },
  name: { fontFamily: fontFamily.bold, fontSize: fontSizes.body },
  meta: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption },
  notes: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption },
  badge: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  badgeLabel: { fontFamily: fontFamily.bold, fontSize: fontSizes.eyebrow },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
});
