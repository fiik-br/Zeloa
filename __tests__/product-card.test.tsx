import { fireEvent, render, screen } from '@testing-library/react-native';

import { ProductCard } from '@/components/features/products/ProductCard';
import type { Product } from '@/db/repositories/product-repository';
import { strings } from '@/i18n/pt-BR';

const base: Product = {
  id: 'p1',
  name: 'Sérum',
  brand: 'Marca X',
  category: 'serum',
  activeIngredients: ['vitamina c', 'niacinamida'],
  openedAt: '2026-11-01',
  paoMonths: 6,
  expiresAt: '2027-05-01',
  notes: 'Usar à noite',
  photoUri: null,
  archived: false,
  createdAt: '2026-11-01T10:00:00.000Z',
};

const todayKey = '2026-12-10';

it('shows expiry far in the future', async () => {
  await render(
    <ProductCard
      product={base}
      todayKey={todayKey}
      onEdit={jest.fn()}
      onToggleArchived={jest.fn()}
      onDelete={jest.fn()}
    />,
  );
  expect(screen.getByText('Sérum')).toBeOnTheScreen();
  expect(screen.getByText(/Marca X/)).toBeOnTheScreen();
  expect(screen.getAllByText(/1 de maio/).length).toBeGreaterThan(0);
  expect(screen.getByText('Usar à noite')).toBeOnTheScreen();
});

it('marks soon-to-expire products', async () => {
  await render(
    <ProductCard
      product={{ ...base, expiresAt: '2026-12-20' }}
      todayKey={todayKey}
      onEdit={jest.fn()}
      onToggleArchived={jest.fn()}
      onDelete={jest.fn()}
    />,
  );
  expect(screen.getByText(strings.produtos.expiresSoon)).toBeOnTheScreen();
  expect(
    screen.getByText(strings.produtos.expiresInDays.replace('{days}', '10')),
  ).toBeOnTheScreen();
});

it('marks expired products', async () => {
  await render(
    <ProductCard
      product={{ ...base, expiresAt: '2026-12-01' }}
      todayKey={todayKey}
      onEdit={jest.fn()}
      onToggleArchived={jest.fn()}
      onDelete={jest.fn()}
    />,
  );
  expect(screen.getByText(strings.produtos.expired)).toBeOnTheScreen();
});

it('handles products without expiry and archived state', async () => {
  const onToggleArchived = jest.fn();
  await render(
    <ProductCard
      product={{
        ...base,
        expiresAt: null,
        activeIngredients: [],
        notes: '',
        archived: true,
        brand: '',
      }}
      todayKey={todayKey}
      onEdit={jest.fn()}
      onToggleArchived={onToggleArchived}
      onDelete={jest.fn()}
    />,
  );
  expect(screen.getByText(strings.produtos.noExpiry)).toBeOnTheScreen();
  await fireEvent.press(screen.getByText(strings.produtos.unarchive));
  expect(onToggleArchived).toHaveBeenCalled();
});

it('routes edit and delete callbacks', async () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  await render(
    <ProductCard
      product={base}
      todayKey={todayKey}
      onEdit={onEdit}
      onToggleArchived={jest.fn()}
      onDelete={onDelete}
    />,
  );
  await fireEvent.press(screen.getByText(strings.produtos.edit));
  await fireEvent.press(screen.getByText(strings.produtos.delete));
  expect(onEdit).toHaveBeenCalledWith(base);
  expect(onDelete).toHaveBeenCalledWith(base);
});
