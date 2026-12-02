jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  ZoomIn: { duration: () => ({}) },
}));
