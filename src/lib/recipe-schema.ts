import { z } from "zod";

export const recipeFieldSchema = z.object({
  name: z.string().trim().min(1).max(60),
  selector: z.string().trim().min(1).max(300),
  attr: z.string().trim().max(40).optional(),
  multiple: z.boolean().optional(),
});

export const recipeFieldsSchema = z
  .array(recipeFieldSchema)
  .min(1)
  .max(30)
  .refine((fields) => new Set(fields.map((field) => field.name)).size === fields.length, {
    message: "Field names must be unique.",
  });

export type RecipeField = z.infer<typeof recipeFieldSchema>;

export const MAX_PAGINATION_PAGES = 5;

export const paginationSchema = z
  .object({
    nextSelector: z.string().trim().max(300).optional(),
    maxPages: z.number().int().min(1).max(MAX_PAGINATION_PAGES).default(1),
  })
  .refine((pagination) => pagination.maxPages === 1 || Boolean(pagination.nextSelector), {
    message: "A next-page selector is required when crawling multiple pages.",
    path: ["nextSelector"],
  });

export const recipeSchema = z.object({
  site: z.string().trim().min(1).max(100),
  startUrl: z
    .string()
    .trim()
    .url()
    .max(2000)
    .regex(/^https?:\/\//i, "Use an http(s) address"),
  fields: recipeFieldsSchema,
  pagination: paginationSchema.default({ maxPages: 1 }),
});

export type SavedRecipeConfig = {
  fields: RecipeField[];
  pagination: { nextSelector: string | undefined; maxPages: number };
};

export const savedRecipeConfigSchema = z.union([
  recipeFieldsSchema.transform((fields): SavedRecipeConfig => ({
    fields,
    pagination: { maxPages: 1, nextSelector: undefined },
  })),
  z
    .object({ fields: recipeFieldsSchema, pagination: paginationSchema })
    .transform(({ fields, pagination }): SavedRecipeConfig => ({
      fields,
      pagination: { maxPages: pagination.maxPages, nextSelector: pagination.nextSelector },
    })),
]);
