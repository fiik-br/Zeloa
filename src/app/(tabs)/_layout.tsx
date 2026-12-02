import {
  CalendarCheck,
  ListChecks,
  Package,
  TrendingUp,
  User,
  type LucideIcon,
} from 'lucide-react-native';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';

interface TabDefinition {
  name: string;
  title: string;
  icon: LucideIcon;
}

const tabDefinitions: TabDefinition[] = [
  { name: 'hoje', title: strings.tabs.hoje, icon: CalendarCheck },
  { name: 'rotinas', title: strings.tabs.rotinas, icon: ListChecks },
  { name: 'produtos', title: strings.tabs.produtos, icon: Package },
  { name: 'progresso', title: strings.tabs.progresso, icon: TrendingUp },
  { name: 'perfil', title: strings.tabs.perfil, icon: User },
];
export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.onPrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarActiveBackgroundColor: colors.primary,
        tabBarInactiveBackgroundColor: colors.surface,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + spacing.xs,
            height: 72 + insets.bottom,
          },
        ],
        tabBarItemStyle: styles.tabBarItem,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      {tabDefinitions.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ color, size, focused }) => (
              <Icon color={color} size={size} strokeWidth={focused ? 2.4 : 2} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: { borderTopWidth: 1, paddingTop: spacing.xs },
  tabBarItem: {
    minHeight: 48,
    borderRadius: spacing.md,
    marginHorizontal: spacing.xs,
  },
  tabBarLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSizes.caption,
    marginTop: spacing.xs,
  },
});
