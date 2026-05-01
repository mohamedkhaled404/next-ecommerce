import { z } from 'zod';
export const createProductSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(200),
    slug: z.string().min(2),
    description: z.string().optional(),
    price: z.number().nonnegative(),
    stock: z.number().int().nonnegative(),
    category: z.string().length(24),
    images: z.array(z.object({ url: z.string().url(), publicId: z.string() })).optional(),
  }),
});
