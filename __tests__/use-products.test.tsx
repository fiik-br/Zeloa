import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Product } from '@/db/repositories/product-repository';
import { useProducts } from '@/hooks/use-products';
import { strings } from '@/i18n/pt-BR';

const mockList = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockSetArchived = jest.fn();
const mockDelete = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/product-repository', () => ({
  createProductRepository: () => ({
    list: mockList,
    create: mockCreate,
    update: mockUpdate,
    setArchived: mockSetArchived,
    delete: mockDelete,
  }),
}));

const product: Product = {
  id: 'p1',
  name: 'Sérum Vitamina C',
  brand: 'Marca X',
  category: 'serum',
  activeIngredients: ['vitamina c'],
  openedAt: '2026-11-01',
  paoMonths: 6,
  expiresAt: '2027-05-01',
  notes: '',
  photoUri: null,
  archived: false,
  createdAt: '2026-11-01T10:00:00.000Z',
};

beforeEach(() => {
  mockList.mockReset().mockResolvedValue([product]);
  mockCreate.mockReset().mockResolvedValue(product);
  mockUpdate.mockReset().mockResolvedValue(product);
  mockSetArchived.mockReset().mockResolvedValue({ ...product, archived: true });
  mockDelete.mockReset().mockResolvedValue(undefined);
});

it('lists products', async () => {
  const { result } = await renderHook(() => useProducts());
  await waitFor(() => expect(result.current.products).toEqual([product]));
  expect(result.current.loading).toBe(false);
  expect(result.current.error).toBeNull();
});

it('creates, updates, archives and deletes, reloading after each', async () => {
  const { result } = await renderHook(() => useProducts());
  await waitFor(() => expect(result.current.products.length).toBe(1));

  await act(async () => {
    await result.current.createProduct({ name: 'Novo' });
  });
  expect(mockCreate).toHaveBeenCalledWith({ name: 'Novo' });

  await act(async () => {
    await result.current.updateProduct('p1', { name: 'Editado' });
  });
  expect(mockUpdate).toHaveBeenCalledWith('p1', { name: 'Editado' });

  await act(async () => {
    await result.current.setArchived('p1', true);
  });
  expect(mockSetArchived).toHaveBeenCalledWith('p1', true);

  await act(async () => {
    await result.current.deleteProduct('p1');
  });
  expect(mockDelete).toHaveBeenCalledWith('p1');
});

it('surfaces load errors', async () => {
  mockList.mockRejectedValue(new Error('boom'));
  const { result } = await renderHook(() => useProducts());
  await waitFor(() => expect(result.current.error).toBe(strings.produtos.loadError));
  expect(result.current.loading).toBe(false);
});
