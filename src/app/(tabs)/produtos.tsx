import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PackageIcon } from '@/components/icons';
import { ProductCard } from '@/components/features/products/ProductCard';
import { ProductForm } from '@/components/features/products/ProductForm';
import { Button, EmptyState, Header, Input, Sheet } from '@/components/ui';
import type { Product } from '@/db/repositories/product-repository';
import type { ProductCategory } from '@/db/schema';
import { useProducts } from '@/hooks/use-products';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';
import { todayLocalDateKey } from '@/utils/date';

const CATEGORY_FILTERS: { value: ProductCategory | null; label: string }[] = [
  { value: null, label: strings.produtos.allCategories },
  { value: 'cleanser', label: strings.produtos.categoryCleanser },
  { value: 'toner', label: strings.produtos.categoryToner },
  { value: 'serum', label: strings.produtos.categorySerum },
  { value: 'moisturizer', label: strings.produtos.categoryMoisturizer },
  { value: 'sunscreen', label: strings.produtos.categorySunscreen },
  { value: 'acne_treatment', label: strings.produtos.categoryAcneTreatment },
  { value: 'exfoliant', label: strings.produtos.categoryExfoliant },
  { value: 'mask', label: strings.produtos.categoryMask },
  { value: 'shampoo', label: strings.produtos.categoryShampoo },
  { value: 'conditioner', label: strings.produtos.categoryConditioner },
  { value: 'finisher', label: strings.produtos.categoryFinisher },
  { value: 'other', label: strings.produtos.categoryOther },
];

type Editing = { mode: 'new' } | { mode: 'edit'; product: Product } | null;

export default function ProdutosScreen() {
  const { colors } = useTheme();
  const t = strings.produtos;
  const todayKey = todayLocalDateKey();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ProductCategory | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);

  const {
    products,
    loading,
    error,
    reload,
    createProduct,
    updateProduct,
    setArchived,
    deleteProduct,
  } = useProducts({ category: category ?? undefined });

  const visible = useMemo(() => {
    const base = showArchived ? products : products.filter((product) => !product.archived);
    const query = search.trim().toLowerCase();
    if (query.length === 0) return base;
    return base.filter((product) =>
      `${product.name} ${product.brand}`.toLowerCase().includes(query),
    );
  }, [products, showArchived, search]);

  async function handleSubmit(values: Parameters<typeof createProduct>[0]) {
    if (editing?.mode === 'edit') {
      await updateProduct(editing.product.id, values);
    } else {
      await createProduct(values);
    }
    setEditing(null);
  }

  function confirmDelete(product: Product) {
    Alert.alert(t.deleteConfirmTitle, t.deleteConfirmBody, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () => void deleteProduct(product.id),
      },
    ]);
  }

  if (loading) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
          <Header eyebrow={strings.eyebrow} title={strings.tabs.produtos} />
          <Text style={{ color: colors.textMuted }}>{strings.common.loading}</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <Header eyebrow={strings.eyebrow} title={strings.tabs.produtos} />

        {error ? (
          <View style={styles.section}>
            <Text style={{ color: colors.errorText }}>{error}</Text>
            <Button label={strings.common.retry} variant="outline" onPress={() => void reload()} />
          </View>
        ) : (
          <>
            <Input
              value={search}
              onChangeText={setSearch}
              placeholder={t.searchHint}
              accessibilityLabel={t.searchHint}
              testID="product-search"
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
              {CATEGORY_FILTERS.map((option) => {
                const selected = category === option.value;
                return (
                  <Pressable
                    key={option.value ?? 'all'}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setCategory(option.value)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected ? colors.primary : colors.surfaceMuted,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    testID={`product-filter-${option.value ?? 'all'}`}
                  >
                    <Text
                      style={[
                        styles.chipLabel,
                        { color: selected ? colors.onPrimary : colors.textMuted },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: showArchived }}
              onPress={() => setShowArchived((value) => !value)}
              style={styles.archivedToggle}
              testID="product-show-archived"
            >
              <Text style={[styles.archivedLabel, { color: colors.textMuted }]}>
                {showArchived ? strings.produtos.hideArchived : strings.produtos.showArchived}
              </Text>
            </Pressable>

            {products.length === 0 ? (
              <EmptyState
                icon={<PackageIcon color={colors.primary} size={44} />}
                title={t.empty}
                description={t.emptyDescription}
              />
            ) : visible.length === 0 ? (
              <Text style={[styles.noResults, { color: colors.textMuted }]}>{t.empty}</Text>
            ) : (
              visible.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  todayKey={todayKey}
                  onEdit={(item) => setEditing({ mode: 'edit', product: item })}
                  onToggleArchived={(item) => void setArchived(item.id, !item.archived)}
                  onDelete={confirmDelete}
                />
              ))
            )}

            <Button
              label={t.new}
              testID="product-new-button"
              onPress={() => setEditing({ mode: 'new' })}
            />
          </>
        )}
      </ScrollView>

      <Sheet
        title={editing?.mode === 'edit' ? t.edit : t.new}
        visible={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <ProductForm
            key={editing.mode === 'edit' ? editing.product.id : 'new'}
            initial={editing.mode === 'edit' ? editing.product : null}
            onSubmit={handleSubmit}
          />
        ) : null}
      </Sheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  section: { gap: spacing.sm },
  chipsRow: { marginHorizontal: -spacing.xl, paddingHorizontal: spacing.xl },
  chip: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
  },
  chipLabel: { fontFamily: fontFamily.semibold, fontSize: fontSizes.caption },
  archivedToggle: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  archivedLabel: { fontFamily: fontFamily.semibold, fontSize: fontSizes.caption },
  noResults: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
});
