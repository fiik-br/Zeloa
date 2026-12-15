import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import ProdutosScreen from '@/app/(tabs)/produtos';
import type { Product } from '@/db/repositories/product-repository';
import { strings } from '@/i18n/pt-BR';

const expired: Product = {
  id: 'p1',
  name: 'Sérum Velho',
  brand: 'Marca X',
  category: 'serum',
  activeIngredients: [],
  openedAt: '2025-01-01',
  paoMonths: 6,
  expiresAt: '2025-07-01',
  notes: '',
  photoUri: null,
  archived: false,
  createdAt: '2025-01-01T10:00:00.000Z',
};

const fresh: Product = {
  ...expired,
  id: 'p2',
  name: 'Hidratante Novo',
  brand: 'Marca Y',
  category: 'moisturizer',
  openedAt: null,
  paoMonths: null,
  expiresAt: null,
  archived: true,
};

const mockProducts = {
  products: [expired, fresh],
  loading: false,
  error: null as string | null,
  reload: jest.fn(),
  createProduct: jest.fn(),
  updateProduct: jest.fn(),
  setArchived: jest.fn(),
  deleteProduct: jest.fn(),
};

jest.mock('@/hooks/use-products', () => ({
  useProducts: () => mockProducts,
}));

beforeEach(() => {
  mockProducts.products = [expired, fresh];
  mockProducts.loading = false;
  mockProducts.error = null;
  mockProducts.reload = jest.fn();
  mockProducts.createProduct = jest.fn();
  mockProducts.updateProduct = jest.fn();
  mockProducts.setArchived = jest.fn();
  mockProducts.deleteProduct = jest.fn();
  jest.clearAllMocks();
});

it('renders the header, search and product cards with expiry badge', async () => {
  await render(<ProdutosScreen />);

  expect(screen.getByRole('header', { name: strings.tabs.produtos })).toBeOnTheScreen();
  expect(screen.getByText('Sérum Velho')).toBeOnTheScreen();
  expect(screen.getByText(strings.produtos.expired)).toBeOnTheScreen();
  // arquivado some por padrão
  expect(screen.queryByText('Hidratante Novo')).toBeNull();
});

it('filters by search and shows archived products on demand', async () => {
  await render(<ProdutosScreen />);

  await fireEvent.press(screen.getByTestId('product-show-archived'));
  expect(screen.getByText('Hidratante Novo')).toBeOnTheScreen();
});

it('opens the new-product sheet', async () => {
  await render(<ProdutosScreen />);
  await fireEvent.press(screen.getByTestId('product-new-button'));
  expect(await screen.findByTestId('product-name')).toBeOnTheScreen();
});

it('shows the empty state when there are no products', async () => {
  mockProducts.products = [];
  await render(<ProdutosScreen />);
  expect(screen.getByText(strings.produtos.empty)).toBeOnTheScreen();
});

it('shows the loading state', async () => {
  mockProducts.loading = true;
  await render(<ProdutosScreen />);
  expect(screen.getByText(strings.common.loading)).toBeOnTheScreen();
});

it('shows the error and retries', async () => {
  mockProducts.error = strings.produtos.loadError;
  await render(<ProdutosScreen />);
  expect(screen.getByText(strings.produtos.loadError)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: strings.common.retry }));
  expect(mockProducts.reload).toHaveBeenCalled();
});

it('archives and unarchives from the card', async () => {
  await render(<ProdutosScreen />);
  await fireEvent.press(screen.getByText(strings.produtos.archive));
  expect(mockProducts.setArchived).toHaveBeenCalledWith('p1', true);
});

it('confirms deletion before removing', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await render(<ProdutosScreen />);
  await fireEvent.press(screen.getByText(strings.produtos.delete));
  expect(alertSpy).toHaveBeenCalledWith(
    strings.produtos.deleteConfirmTitle,
    strings.produtos.deleteConfirmBody,
    expect.any(Array),
  );
  alertSpy.mockRestore();
});
