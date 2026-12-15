import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, Input, Select } from '@/components/ui';
import type { SelectOption } from '@/components/ui/Select';
import type { RoutineStepInput } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

const NO_PRODUCT = '__none__';

function reindex(steps: RoutineStepInput[]): RoutineStepInput[] {
  return steps.map((step, index) => ({ ...step, position: index }));
}

export interface RoutineStepEditorProps {
  steps: RoutineStepInput[];
  onChange: (steps: RoutineStepInput[]) => void;
  /** Produtos disponíveis para vincular à etapa (opcional). */
  productOptions?: readonly SelectOption<string>[];
}

export function RoutineStepEditor({
  steps,
  onChange,
  productOptions = [],
}: RoutineStepEditorProps) {
  const { colors } = useTheme();
  const t = strings.rotinas;

  function update(index: number, patch: Partial<RoutineStepInput>) {
    onChange(reindex(steps.map((step, i) => (i === index ? { ...step, ...patch } : step))));
  }

  function addStep() {
    onChange(
      reindex([
        ...steps,
        { title: '', instruction: '', productId: null, waitSeconds: 0, position: steps.length },
      ]),
    );
  }

  function removeStep(index: number) {
    onChange(reindex(steps.filter((_, i) => i !== index)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(reindex(next));
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>{t.steps}</Text>
      {steps.map((step, index) => (
        <Card key={`step-${index}`} style={styles.step}>
          <Input
            label={t.stepTitle}
            value={step.title}
            onChangeText={(value) => update(index, { title: value })}
          />
          <Input
            label={t.instruction}
            value={step.instruction}
            onChangeText={(value) => update(index, { instruction: value })}
            multiline
          />
          <Input
            label={t.waitSeconds}
            value={String(step.waitSeconds)}
            keyboardType="number-pad"
            onChangeText={(value) =>
              update(index, { waitSeconds: Number.parseInt(value, 10) || 0 })
            }
          />
          {productOptions.length > 0 ? (
            <Select
              label={strings.produtos.linkProduct}
              options={[
                { value: NO_PRODUCT, label: strings.produtos.noProduct },
                ...productOptions,
              ]}
              value={step.productId ?? NO_PRODUCT}
              onValueChange={(value) =>
                update(index, { productId: value === NO_PRODUCT ? null : value })
              }
              accessibilityLabel={strings.produtos.linkProduct}
            />
          ) : null}
          <View style={styles.row}>
            <Button
              label={t.moveUp}
              variant="outline"
              onPress={() => move(index, -1)}
              disabled={index === 0}
            />
            <Button
              label={t.moveDown}
              variant="outline"
              onPress={() => move(index, 1)}
              disabled={index === steps.length - 1}
            />
            <Button label={t.removeStep} variant="danger" onPress={() => removeStep(index)} />
          </View>
        </Card>
      ))}
      <Button label={t.addStep} variant="secondary" onPress={addStep} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  heading: { fontWeight: '600' },
  step: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
