// トップページの木（SiteTree.astro）のブラウザ側の動き。
// 頂点や枝の持ち場に近づくと、根からその頂点までの道を朱にして、
// その枝の葉を開き、画像と説明を出す。

type NodeData = { p: string | null; label: string; meta: string; branch: string | null };
type PreviewData = { x: number; y: number; w: number; h: number; round: boolean; src: string };
type TreeData = {
  now: string;
  nodes: Record<string, NodeData>;
  previews: Record<string, PreviewData>;
  cross: { from: string; to: string }[];
};

function setupTree(root: HTMLElement) {
  const json = root.querySelector<HTMLScriptElement>("[data-tree-data]");
  if (!json || root.dataset.ready) return;
  root.dataset.ready = "1";

  const data = JSON.parse(json.textContent ?? "{}") as TreeData;
  const svg = root.querySelector("svg")!;
  const nodeEls = new Map<string, SVGElement>();
  const edgeEls = new Map<string, SVGElement>();
  root.querySelectorAll<SVGElement>(".tree-node").forEach((el) => nodeEls.set(el.dataset.id!, el));
  root.querySelectorAll<SVGElement>(".tree-edge").forEach((el) => edgeEls.set(el.dataset.id!, el));
  const crossEls = Array.from(root.querySelectorAll<SVGElement>(".tree-cross"));
  const preview = root.querySelector(".tree-preview")!;
  const previewShapes = root.querySelectorAll(".tree-preview-shape");
  const previewImg = root.querySelector(".tree-preview-img")!;
  const crumb = root.querySelector(".tree-crumb")!;
  const meta = root.querySelector(".tree-meta")!;

  let current: string | null = null;

  const branchOf = (id: string): string | null => {
    const n = data.nodes[id];
    if (n.branch) return n.branch;
    if (n.p === "root" && id !== "path") return id;
    return null;
  };

  function show(target: string | null) {
    current = target;
    const id = target ?? data.now;
    const active = target !== null;

    const on = new Set<string>();
    const chain: string[] = [];
    for (let c: string | null = id; c; c = data.nodes[c].p) {
      on.add(c);
      chain.unshift(data.nodes[c].label);
    }
    const open = active ? branchOf(id) : null;

    root.classList.toggle("is-active", active);
    nodeEls.forEach((el, key) => {
      el.classList.toggle("is-on", on.has(key));
      el.classList.toggle("is-target", active && key === id);
      el.classList.toggle("is-open", data.nodes[key].branch !== null && data.nodes[key].branch === open);
    });
    edgeEls.forEach((el, key) => {
      el.classList.toggle("is-on", on.has(key));
      el.classList.toggle("is-open", data.nodes[key].branch !== null && data.nodes[key].branch === open);
    });
    crossEls.forEach((el) => {
      el.classList.toggle("is-on", active && (el.dataset.a === id || el.dataset.b === id));
    });

    const pv = active ? data.previews[id] : undefined;
    if (pv) {
      previewShapes.forEach((shape) => {
        shape.setAttribute("x", String(pv.x));
        shape.setAttribute("y", String(pv.y));
        shape.setAttribute("width", String(pv.w));
        shape.setAttribute("height", String(pv.h));
        shape.setAttribute("rx", String(pv.round ? pv.w / 2 : 2));
      });
      previewImg.setAttribute("x", String(pv.x));
      previewImg.setAttribute("y", String(pv.y));
      previewImg.setAttribute("width", String(pv.w));
      previewImg.setAttribute("height", String(pv.h));
      previewImg.setAttribute("href", pv.src);
    }
    preview.classList.toggle("is-on", Boolean(pv));

    crumb.textContent = chain.join(" / ");
    meta.textContent = data.nodes[id].meta;
  }

  // マウスは近づいただけで開く。タッチは1回目のタップで開き、2回目で移動する
  // focus はキーボードで移ってきたときだけ使う。タップやクリックでも focus は起きるので、
  // 直前に指やマウスが触れていたら無視する（でないと1回目のタップで移動してしまう）
  let lastPointer = "mouse";
  let lastPointerAt = 0;
  svg.addEventListener("pointerdown", (e) => {
    lastPointer = e.pointerType;
    lastPointerAt = Date.now();
  });

  nodeEls.forEach((el, id) => {
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") show(id);
    });
    el.addEventListener("focus", () => {
      if (Date.now() - lastPointerAt > 1000) show(id);
    });
    el.addEventListener("click", (e) => {
      if (lastPointer === "touch" && current !== id) {
        e.preventDefault();
        show(id);
      }
    });
  });

  root.querySelectorAll<SVGElement>(".tree-zone").forEach((zone) => {
    const branch = zone.dataset.zone!;
    zone.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") show(branch);
    });
    zone.addEventListener("click", () => show(branch));
  });

  svg.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") show(null);
  });
  root.addEventListener("focusout", (e) => {
    if (!(e.relatedTarget instanceof Node) || !root.contains(e.relatedTarget)) show(null);
  });

  show(null);
}

export function initTrees() {
  document.querySelectorAll<HTMLElement>("[data-tree]").forEach(setupTree);
}
