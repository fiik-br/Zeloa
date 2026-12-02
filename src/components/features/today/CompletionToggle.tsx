import { Checkbox } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';

export interface CompletionToggleProps {
  label: string;
  done: boolean;
  onToggle: (done: boolean) => void;
  disabled?: boolean;
}

export function CompletionToggle({ label, done, onToggle, disabled }: CompletionToggleProps) {
  return (
    <Checkbox
      label={label}
      value={done}
      onValueChange={onToggle}
      disabled={disabled}
      accessibilityHint={done ? strings.common.selected : strings.common.notSelected}
    />
  );
}
