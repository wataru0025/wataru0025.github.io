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
    // トップの木の頂点に付く短い名前。未指定ならタイトルの先頭を使う
    short: z.string().optional(),
    // 年表（consts.ts の TIMELINE）のどの出来事についての記事か。label で指定する。
    // 指定すると木で記事と出来事が破線で結ばれる
    event: z.string().optional(),
  }),
});

export const collections = { blog };
