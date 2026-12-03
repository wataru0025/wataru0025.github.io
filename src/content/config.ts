import { defineCollection, z } from "astro:content";

const blog = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().optional(),
    // SNSシェア用のサムネイル (1200x630推奨)。未指定ならサイト共通の画像になる
    image: z.string().optional(),
  }),
});

export const collections = { blog };
