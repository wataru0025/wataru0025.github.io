# cotton7.me

個人サイトのソースです。Astro で作って GitHub Pages に公開しています。

https://cotton7.me

## 構成

```
src/
  pages/          ページ (index / about / blog / links)
  layouts/        PageLayout — 全ページ共通の外枠
  components/     Head, Header, Footer, PageHero, SiteTree, AtCoderTracker など
  content/blog/   ブログ記事 (Markdown)
  lib/            tree.ts (トップの木の配置) / tree-client.ts (木の動き) など
  styles/         global.css — デザイントークンと各パーツのCSS
  consts.ts       サイト名、外部アカウント、相互リンク、年表、AtCoderのハンドル
public/           そのまま配信される画像類
```

## 記事を書く

`src/content/blog/` に Markdown を置くと、`/blog` の一覧とトップの Notes に
自動で載ります。ファイル名がそのまま URL になります。

```markdown
---
title: "記事のタイトル"
description: "一覧に出る短い説明"
date: "2026-08-14"
draft: false
image: "/images/ogp/記事名.png"  # 省略可
short: "短い名前"                # 省略可。トップの木の頂点に付く名前
event: "ICPC"                    # 省略可。年表のどの出来事の記事か
---

本文
```

`draft: true` にすると公開されません。

`image` は X などでシェアされたときに出るサムネイルです。1200×630 の画像を
`public/images/ogp/` に置き、`/images/ogp/ファイル名` で指定します。
省略すると `public/images/ogp/default.png` (サイト共通) が使われます。
トップの木で記事の頂点に近づいたときにも、この画像が出ます。

`short` はトップの木で記事の頂点に付く短い名前です。省略するとタイトルの先頭
8文字になります。`event` に年表（`src/consts.ts` の `TIMELINE`）の `label` を
書くと、木の上で記事とその出来事が破線で結ばれます。

## トップの木

トップページの木は、記事・年表・相互リンク・外部アカウントのデータから
ビルド時に自動で組み立てています。手で描き直す必要はありません。

- `notes/` — 最新の記事（`SITE.NUM_POSTS_ON_HOMEPAGE` 件）
- `path/` — `TIMELINE`。枝分かれしない一本道で、最後の項目が「いま」
- `links/` — `FRIENDS`
- `elsewhere/` — `ACCOUNTS`

相互リンクを足すときは `src/consts.ts` の `FRIENDS` に1行足し、アイコンを
`public/icons/` に置きます。トップの木と `/links` の両方に出ます。

## 見た目を変える

配色とフォントは [src/styles/global.css](src/styles/global.css) の先頭にある
CSS変数にまとまっています。`:root` がライト、`html.dark` がダークで、
変数名が共通なので片方だけ書き換えればテーマ全体に反映されます。

```css
:root {
  --paper:  #f3f2ee;  /* 背景（方眼紙） */
  --grid:   #e4e2dc;  /* 方眼の線 */
  --ink:    #1a1a1a;  /* 文字と線 */
  --accent: #e0431a;  /* 朱。木の「いま」への道など */
}
```

同じ色は `tailwind.config.mjs` にも登録してあるので、`text-accent-ink` や
`border-line` のようなクラスとしても使えます。

## AtCoder のレート

about ページのレートとグラフは、ビルド時に AtCoder から取得しています。
ハンドルは `src/consts.ts` の `ATCODER.HANDLE` を変えるだけです。

## コマンド

| コマンド | 内容 |
| :--- | :--- |
| `npm install` | 依存をインストール |
| `npm run dev` | 開発サーバーを `localhost:4321` で起動 |
| `npm run dev:network` | 同じLAN内の別端末からも見られる状態で起動 |
| `npm run build` | 型チェックしてから `./dist/` にビルド |
| `npm run preview` | ビルド結果をローカルで確認 |
| `npm run lint` | ESLint |
| `npm run lint:fix` | ESLint の自動修正 |

## デプロイ

`main` に push すると [GitHub Actions](.github/workflows/astro.yml) が
ビルドして GitHub Pages に公開します。反映まで1分ほどかかります。

AtCoder のレートはビルド時に取得しているため、毎朝8時(JST)にも自動で
ビルドし直して最新の値に更新しています。

## ライセンス

MIT。[Astro Nano](https://github.com/markhorn-dev/astro-nano) をベースに、
デザインと構成を作り直したものです。
