import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
        <Header title={strings.tabs.progresso} />
        <EmptyState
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
