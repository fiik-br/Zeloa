import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChartIcon } from '@/components/icons';
import { EmptyState, Header } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function ProgressoScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <Header eyebrow="Zeloa / Progresso" title={strings.tabs.progresso} />
        <EmptyState
          icon={<ChartIcon color={colors.primary} size={44} />}
          title={strings.common.comingSoon}
          description={strings.common.comingSoonDescription}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
});
