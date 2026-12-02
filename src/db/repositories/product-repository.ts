import { and, asc, eq } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { notificationMap, products, type ProductCategory } from '@/db/schema';
import {
  productInputSchema,
  productUpdateSchema,
  type ProductInput,
  type ProductUpdate,
} from '@/db/validation';
import { calculateProductExpiry } from '@/utils/product';

import { newId } from './id';

export type Product = typeof products.$inferSelect;

export function createProductRepository(db: Database) {
  async function get(id: string): Promise<Product | null> {
    const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async function list(
    options: { archived?: boolean; category?: ProductCategory } = {},
  ): Promise<Product[]> {
    const query = db.select().from(products).orderBy(asc(products.name));
    const conditions = [
      options.archived === undefined ? undefined : eq(products.archived, options.archived),
      options.category === undefined ? undefined : eq(products.category, options.category),
    ].filter((condition): condition is NonNullable<typeof condition> => condition !== undefined);

    if (conditions.length === 0) return query;
    return query.where(and(...conditions));
  }

  async function create(input: ProductInput): Promise<Product> {
    const value = productInputSchema.parse(input);
    const id = newId('product');
    await db.insert(products).values({
      id,
      createdAt: new Date().toISOString(),
      ...value,
      expiresAt: calculateProductExpiry(value.openedAt, value.paoMonths),
    });
    const product = await get(id);
    if (!product) throw new Error('Product could not be read after saving');
    return product;
  }

  async function update(id: string, patch: ProductUpdate): Promise<Product> {
    const value = productUpdateSchema.parse(patch);
    const current = await get(id);
    if (!current) throw new Error('Product does not exist');
    const hasChanges = Object.entries(value).some(([, fieldValue]) => fieldValue !== undefined);
    if (!hasChanges) return current;

    const openedAt = value.openedAt === undefined ? current.openedAt : value.openedAt;
    const paoMonths = value.paoMonths === undefined ? current.paoMonths : value.paoMonths;
    await db
      .update(products)
      .set({ ...value, expiresAt: calculateProductExpiry(openedAt, paoMonths) })
      .where(eq(products.id, id));

    const product = await get(id);
    if (!product) throw new Error('Product does not exist');
    return product;
  }

  async function setArchived(id: string, archived: boolean): Promise<Product> {
    return update(id, { archived });
  }

  async function remove(id: string): Promise<void> {
    await db.transaction(async (tx) => {
      await tx
        .delete(notificationMap)
        .where(and(eq(notificationMap.sourceType, 'product'), eq(notificationMap.sourceId, id)));
      await tx.delete(products).where(eq(products.id, id));
    });
  }

  return { get, list, create, update, setArchived, delete: remove };
}
