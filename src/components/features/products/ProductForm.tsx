import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Checkbox, Input, Select } from '@/components/ui';
import type { Product } from '@/db/repositories/product-repository';
import type { ProductCategory } from '@/db/schema';
import type { ProductInput } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export type ProductFormValues = ProductInput;

export interface ProductFormProps {
  initial?: Product | null;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}

const CATEGORIES: { value: ProductCategory; label: string }[] = [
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

function nullableDate(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function nullableInt(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

export function ProductForm({ initial, onSubmit }: ProductFormProps) {
  const { colors } = useTheme();
  const t = strings.produtos;

  const [name, setName] = useState(initial?.name ?? '');
  const [brand, setBrand] = useState(initial?.brand ?? '');
  const [category, setCategory] = useState<ProductCategory>(initial?.category ?? 'other');
  const [openedAt, setOpenedAt] = useState(initial?.openedAt ?? '');
  const [paoMonths, setPaoMonths] = useState(initial?.paoMonths?.toString() ?? '');
  const [activeIngredients, setActiveIngredients] = useState(
    initial?.activeIngredients.join(', ') ?? '',
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [archived, setArchived] = useState(initial?.archived ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        brand: brand.trim(),
        category,
        activeIngredients: activeIngredients
          .split(',')
          .map((item) => item.trim())
          .filter((item) => item.length > 0),
        openedAt: nullableDate(openedAt),
        paoMonths: nullableInt(paoMonths),
        notes: notes.trim(),
        photoUri: initial?.photoUri ?? null,
        archived,
      });
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Input label={t.name} value={name} onChangeText={setName} testID="product-name" />
      <Input label={t.brand} value={brand} onChangeText={setBrand} testID="product-brand" />
      <Select
        label={t.category}
        options={CATEGORIES}
        value={category}
        onValueChange={setCategory}
        accessibilityLabel={t.category}
      />
      <Input
        label={t.openedAt}
        value={openedAt}
        onChangeText={setOpenedAt}
        placeholder="AAAA-MM-DD"
        testID="product-opened-at"
      />
      <Input
        label={t.paoMonths}
        value={paoMonths}
        onChangeText={setPaoMonths}
        keyboardType="number-pad"
        testID="product-pao"
      />
      <Input
        label={t.activeIngredients}
        value={activeIngredients}
        onChangeText={setActiveIngredients}
        testID="product-ingredients"
      />
      <Input
        label={t.notes}
        value={notes}
        onChangeText={setNotes}
        multiline
        testID="product-notes"
      />
      <Checkbox
        label={t.archive}
        value={archived}
        onValueChange={setArchived}
        testID="product-archived"
      />
      {error ? <Text style={{ color: colors.errorText }}>{error}</Text> : null}
      <Button
        label={strings.common.save}
        loading={saving}
        fullWidth
        testID="product-submit"
        onPress={() => void submit()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
});
