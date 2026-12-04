import { render, screen } from '@testing-library/react-native';

import {
  APP_ICON_KEYS,
  AppIcon,
  ArrowLeftIcon,
  BellIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PackageIcon,
  PencilIcon,
  PlusIcon,
  ROUTINE_ICON_KEYS,
  RoutineIcon,
  UserIcon,
} from '@/components/icons';

it('renders every routine icon', async () => {
  for (const name of ROUTINE_ICON_KEYS) {
    await render(<RoutineIcon name={name} testID={`icon-${name}`} />);
    expect(screen.getByTestId(`icon-${name}`)).toBeOnTheScreen();
  }
});

it('renders the navigation icons', async () => {
  const icons = [
    ArrowLeftIcon,
    BellIcon,
    CalendarIcon,
    ChartIcon,
    CheckIcon,
    CheckSquareIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CloseIcon,
    PackageIcon,
    PencilIcon,
    PlusIcon,
    UserIcon,
  ];

  for (const [index, Icon] of icons.entries()) {
    await render(<Icon testID={`nav-${index}`} />);
    expect(screen.getByTestId(`nav-${index}`)).toBeOnTheScreen();
  }
});

it('renders every app icon and falls back to sparkles', async () => {
  for (const name of APP_ICON_KEYS) {
    await render(<AppIcon name={name} testID={`app-${name}`} />);
    expect(screen.getByTestId(`app-${name}`)).toBeOnTheScreen();
  }

  await render(<AppIcon name={'unknown' as never} testID="app-fallback" />);
  expect(screen.getByTestId('app-fallback')).toBeOnTheScreen();
});

it('falls back to sparkles for an unknown icon key', async () => {
  await render(<RoutineIcon name={'unknown' as never} testID="fallback" />);
  expect(screen.getByTestId('fallback')).toBeOnTheScreen();
});
