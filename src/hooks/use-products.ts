import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import { createProductRepository, type Product } from '@/db/repositories/product-repository';
import type { ProductCategory } from '@/db/schema';
import type { ProductInput, ProductUpdate } from '@/db/validation';
import * as schema from '@/db/schema';
import { strings } from '@/i18n/pt-BR';

export interface UseProductsResult {
  products: Product[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  createProduct: (input: ProductInput) => Promise<Product>;
  updateProduct: (id: string, patch: ProductUpdate) => Promise<Product>;
  setArchived: (id: string, archived: boolean) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
}

export function useProducts(
  options: {
    archived?: boolean;
    category?: ProductCategory;
  } = {},
): UseProductsResult {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const repo = useMemo(() => createProductRepository(db), [db]);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setProducts(await repo.list(options));
    } catch {
      setError(strings.produtos.loadError);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo, options.archived, options.category]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const createProduct = useCallback(
    async (input: ProductInput): Promise<Product> => {
      const product = await repo.create(input);
      await reload();
      return product;
    },
    [repo, reload],
  );

  const updateProduct = useCallback(
    async (id: string, patch: ProductUpdate): Promise<Product> => {
      const product = await repo.update(id, patch);
      await reload();
      return product;
    },
    [repo, reload],
  );

  const setArchived = useCallback(
    async (id: string, archived: boolean): Promise<Product> => {
      const product = await repo.setArchived(id, archived);
      await reload();
      return product;
    },
    [repo, reload],
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<void> => {
      await repo.delete(id);
      await reload();
    },
    [repo, reload],
  );

  return {
    products,
    loading,
    error,
    reload,
    createProduct,
    updateProduct,
    setArchived,
    deleteProduct,
  };
}
