// トップページの「サイトの木」のレイアウトをビルド時に計算する。
//
// 根 cotton から notes / path / links / elsewhere の4本に分かれる。
// - path は枝分かれしない一本道（年表）で、いつも見えている
// - それ以外の枝はふだん畳まれていて、カーソルが近づいたときだけ葉が開く
// - 枝ごとに横の持ち場（ZONE）を決め、開いた葉がほかの枝の場所に入らないようにする
//
// 座標は SVG の viewBox（W x H）上の値。

import type { Account, Friend, TimelineItem } from "@types";

export type TreeNode = {
  id: string;
  parent: string | null;
  /** 頂点に付く短い名前 */
  label: string;
  /** 木の下に出す説明 */
  meta: string;
  href?: string;
  external?: boolean;
  /** 近づいたときに出す画像 */
  image?: string;
  /** avatar は丸く、それ以外は 16:9 で出す */
  imageShape?: "avatar" | "wide";
  /** 枝なら、その枝が持つ葉の数 */
  count?: number;
  /** 畳める枝の葉なら、その枝の id */
  branch?: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  anchor: "start" | "middle";
};

export type TreeZone = { branch: string; x: number; y: number; w: number; h: number };

export type Preview = { x: number; y: number; w: number; h: number; round: boolean };

export type Tree = {
  width: number;
  height: number;
  nodes: TreeNode[];
  zones: TreeZone[];
  /** ふだん強調する頂点（年表の最後＝いま） */
  nowId: string;
  /** 記事と出来事を結ぶ破線。どちらかの端に近づいたときだけ出す */
  crossEdges: { from: string; to: string }[];
  previews: Record<string, Preview>;
};

export type TreePost = {
  slug: string;
  title: string;
  /** 木の頂点に付く短い名前 */
  short: string;
  date: string;
  image: string;
  /** 年表のどの出来事についての記事か（TIMELINE の index） */
  about?: number;
};

const W = 800;
const ROOT_Y = 40;
const BRANCH_Y = 150;
const CHAIN_TOP = 240;
const CHAIN_STEP = 80;

const BRANCH_X = { path: 110, notes: 290, links: 500, elsewhere: 665 };
const ZONE: Record<string, [number, number]> = {
  notes: [205, 375],
  links: [385, 615],
  elsewhere: [625, 765],
};

export function buildTree(input: {
  posts: TreePost[];
  timeline: TimelineItem[];
  friends: Friend[];
  accounts: Account[];
}): Tree {
  const { posts, timeline, friends, accounts } = input;
  const nodes: TreeNode[] = [];
  const add = (n: Omit<TreeNode, "labelX" | "labelY" | "anchor">) => {
    const node = { ...n, labelX: 0, labelY: 0, anchor: "start" as const };
    nodes.push(node);
    return node;
  };

  add({
    id: "root",
    parent: null,
    label: "cotton",
    meta: "電気通信大学 情報理工学域",
    image: "/icon.jpg",
    imageShape: "avatar",
    x: 400,
    y: ROOT_Y,
  });

  add({ id: "path", parent: "root", label: "path", meta: "通ってきた道", href: "#path", x: BRANCH_X.path, y: BRANCH_Y });
  add({ id: "notes", parent: "root", label: "notes", meta: "書いたもの", href: "/blog", count: posts.length, x: BRANCH_X.notes, y: BRANCH_Y });
  add({ id: "links", parent: "root", label: "links", meta: "となりのサイト", href: "/links", count: friends.length, x: BRANCH_X.links, y: BRANCH_Y });
  add({ id: "elsewhere", parent: "root", label: "elsewhere", meta: "ほかの場所", count: accounts.length, x: BRANCH_X.elsewhere, y: BRANCH_Y });

  // path: 年表の一本道。少しだけ左右に揺らして手描きの木に寄せる
  const wobble = [8, -6, 10, 0, -8, 6];
  let prev = "path";
  timeline.forEach((item, i) => {
    const id = `t${i}`;
    add({
      id,
      parent: prev,
      label: item.label,
      meta: `${item.year}  ${item.body}${i === timeline.length - 1 ? "  ← now" : ""}`,
      image: item.image,
      imageShape: "wide",
      x: BRANCH_X.path + wobble[i % wobble.length],
      y: CHAIN_TOP + i * CHAIN_STEP,
    });
    prev = id;
  });

  // 畳める枝の葉。自分の持ち場の中に弧を描いて並べ、数が多いときは段をずらす
  const fan = (
    branch: string,
    items: { id: string; label: string; meta: string; href: string; external: boolean; image: string; imageShape: "avatar" | "wide" }[],
  ) => {
    const [lo, hi] = ZONE[branch];
    const n = items.length;
    const rows = n <= 4 ? 1 : n <= 10 ? 2 : 3;
    items.forEach((item, k) => {
      const t = (k + 0.5) / n;
      const arc = 36 * (1 - (2 * t - 1) ** 2);
      add({
        ...item,
        parent: branch,
        branch,
        x: lo + (hi - lo) * t,
        y: BRANCH_Y + 80 + arc + 34 * (k % rows),
      });
    });
  };

  fan(
    "notes",
    posts.map((post, i) => ({
      id: `n${i}`,
      label: post.short,
      meta: `${post.date}  ${post.title}`,
      href: `/blog/${post.slug}`,
      external: false,
      image: post.image,
      imageShape: "wide",
    })),
  );
  fan(
    "links",
    friends.map((friend, i) => ({
      id: `f${i}`,
      label: friend.name,
      meta: friend.href.replace(/^https?:\/\//, "").replace(/\/$/, ""),
      href: friend.href,
      external: true,
      image: friend.icon,
      imageShape: "avatar",
    })),
  );
  fan(
    "elsewhere",
    accounts.map((account, i) => ({
      id: `e${i}`,
      label: account.name,
      meta: account.href.replace(/^https?:\/\//, ""),
      href: account.href,
      external: true,
      image: account.icon,
      imageShape: "avatar",
    })),
  );

  // 名前の位置
  for (const n of nodes) {
    if (n.id === "root" || n.id.startsWith("t")) {
      n.labelX = n.x + 12;
      n.labelY = n.y + 4;
    } else if (n.parent === "root") {
      n.labelX = n.x + 10;
      n.labelY = n.y - 10;
    } else {
      n.labelX = n.x;
      n.labelY = n.y + 20;
      n.anchor = "middle";
    }
  }

  const lastChainY = CHAIN_TOP + Math.max(0, timeline.length - 1) * CHAIN_STEP;
  const leafBottom = Math.max(...nodes.filter((n) => n.branch).map((n) => n.y), BRANCH_Y);
  const height = Math.max(lastChainY + 30, leafBottom + 46 + 64 + 10);

  // 近づいたときの画像の位置。葉は名前の真下、根と年表は右横
  const previews: Record<string, Preview> = {};
  for (const n of nodes) {
    if (!n.image) continue;
    const round = n.imageShape === "avatar";
    const w = round ? 64 : 144;
    const h = round ? 64 : 81;
    let x: number;
    let y: number;
    if (n.id === "root" || n.id.startsWith("t")) {
      x = n.x + 90;
      y = n.y - h / 2;
    } else {
      x = n.x - w / 2;
      y = n.y + 46;
    }
    x = Math.max(4, Math.min(W - 4 - w, x));
    y = Math.max(4, Math.min(height - 4 - h, y));
    previews[n.id] = { x, y, w, h, round };
  }

  const zones: TreeZone[] = Object.entries(ZONE).map(([branch, [lo, hi]]) => ({
    branch,
    x: lo,
    y: BRANCH_Y - 20,
    w: hi - lo,
    h: height - BRANCH_Y + 20,
  }));

  const crossEdges: { from: string; to: string }[] = [];
  posts.forEach((post, i) => {
    if (post.about !== undefined && post.about < timeline.length) {
      crossEdges.push({ from: `n${i}`, to: `t${post.about}` });
    }
  });

  return {
    width: W,
    height,
    nodes,
    zones,
    nowId: timeline.length ? `t${timeline.length - 1}` : "path",
    crossEdges,
    previews,
  };
}
