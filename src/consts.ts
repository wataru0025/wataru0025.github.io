import type { Site, Metadata, Friend, TimelineItem, Account } from "@types";

export const SITE: Site = {
  NAME: "Cotton's website",
  EMAIL: "",
  NUM_POSTS_ON_HOMEPAGE: 3,
  // 記事で image を指定しなかったときの SNS シェア画像
  OGP_IMAGE: "/images/ogp/default.png",
};

export const HOME: Metadata = {
  TITLE: "Home",
  DESCRIPTION:
    "電気通信大学の学生 cotton の個人サイト。競技プログラミングと個人開発、その途中で考えたことを書いています。",
};

export const BLOG: Metadata = {
  TITLE: "Notes",
  DESCRIPTION: "競技プログラミングや個人開発、大学のことなどの記録。",
};

export const ATCODER = {
  // AtCoder のユーザー名（ハンドル）。変えたい場合はここだけ書き換える。
  HANDLE: "monsoon7",
};

// 外部アカウント。トップの木の elsewhere/ とプロフィール欄の両方に出る
export const ACCOUNTS: Account[] = [
  {
    name: "AtCoder",
    key: "atcoder",
    handle: ATCODER.HANDLE,
    href: `https://atcoder.jp/users/${ATCODER.HANDLE}`,
    icon: "/icons/services/atcoder.png",
  },
  {
    name: "GitHub",
    key: "github",
    handle: "wataru0025",
    href: "https://github.com/wataru0025",
    icon: "/icons/services/github.svg",
  },
  {
    name: "X",
    key: "x",
    handle: "cotton_tech7",
    href: "https://twitter.com/cotton_tech7",
    icon: "/icons/services/x.svg",
  },
];

// 相互リンク。トップの木の links/ と /links ページの両方に出る
export const FRIENDS: Friend[] = [
  { name: "しおり", href: "https://shiori-02-14.github.io/Homepage/", icon: "/icons/shiori.jpg" },
  { name: "柴犬被り", href: "https://memo.shibadogcap.com/", icon: "/icons/shiba.jpg" },
  { name: "トラマト", href: "https://toramutton.me/", icon: "/icons/toramutton.png" },
  { name: "Fasky", href: "https://thunfasky.com/", icon: "/icons/fasky.jpg" },
  { name: "てせ", href: "https://ctes091x.net/", icon: "/icons/tese.jpg" },
  { name: "えぬぴー", href: "https://negapainter.work/", icon: "/icons/np.jpg" },
  { name: "みり", href: "https://my-pages-3kvr.vercel.app/", icon: "/icons/miri.jpg" },
];

// 年表（古い順）。トップの木では path/ の一本道になり、最後の項目が「いま」になる。
// label は木の頂点に付く短い名前
export const TIMELINE: TimelineItem[] = [
  { year: "2024", label: "浪人", body: "駿台お茶の水校 入学（浪人）" },
  { year: "2025", label: "UEC", body: "電気通信大学 情報理工学域 入学" },
  { year: "2026", label: "基本情報", body: "基本情報技術者試験に合格" },
  {
    year: "2026",
    label: "ICPC",
    body: "ICPC 2026 国内予選に出場",
    image: "/images/icpc2026_standing.png",
  },
];
