import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CalendarIcon,
  ChartIcon,
  CheckSquareIcon,
  PackageIcon,
  UserIcon,
  type IconProps,
} from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';

interface TabDefinition {
  name: string;
  title: string;
  Icon: (props: IconProps) => React.ReactNode;
}

const tabDefinitions: TabDefinition[] = [
  { name: 'hoje', title: strings.tabs.hoje, Icon: CalendarIcon },
  { name: 'rotinas', title: strings.tabs.rotinas, Icon: CheckSquareIcon },
  { name: 'produtos', title: strings.tabs.produtos, Icon: PackageIcon },
  { name: 'progresso', title: strings.tabs.progresso, Icon: ChartIcon },
  { name: 'perfil', title: strings.tabs.perfil, Icon: UserIcon },
];

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarActiveBackgroundColor: colors.primarySoft,
        tabBarInactiveBackgroundColor: 'transparent',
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
      {tabDefinitions.map(({ name, title, Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ color, focused }) => (
              <Icon
                color={(color ?? colors.textMuted) as string}
                size={22}
                strokeWidth={focused ? 2.2 : 1.8}
              />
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
