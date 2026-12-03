export type Site = {
  NAME: string;
  EMAIL: string;
  NUM_POSTS_ON_HOMEPAGE: number;
  OGP_IMAGE: string;
};

export type Metadata = {
  TITLE: string;
  DESCRIPTION: string;
};

export type Account = {
  name: string;
  key: string;
  handle: string;
  href: string;
  icon: string;
};

export type Friend = {
  name: string;
  href: string;
  icon: string;
};

export type TimelineItem = {
  year: string;
  /** トップの木の頂点に付く短い名前 */
  label: string;
  body: string;
  /** 木でこの頂点に近づいたときに出す画像 */
  image?: string;
};
