import { createLetterPhysics } from "./letterPhysics";
export function lettering(host: HTMLElement, request: () => void) {
  const measure = document.createElement("canvas").getContext("2d")!;
  const physics = createLetterPhysics();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let drag:
    | {
        id: number;
        node: HTMLButtonElement;
        key: string;
        dx: number;
        dy: number;
      }
    | undefined;
  let title = "",
    widths: number[] = [],
    total = 0,
    nodes: HTMLButtonElement[] = [];
  function metrics() {
    measure.font = "800 110px 'Barlow Condensed',Impact,sans-serif";
    widths = Array.from(title, (c) => measure.measureText(c).width + 10);
    total = widths.reduce((a, b) => a + b, 0);
    request();
  }
  document.fonts.load("800 110px 'Barlow Condensed'").then(metrics, metrics);
  function reset() {
    physics.reset();
    drag?.node.classList.remove("held");
    drag = undefined;
    request();
  }
  host.addEventListener(
    "pointerdown",
    (e) => {
      const node = e.target;
      if (!(node instanceof HTMLButtonElement) || e.button !== 0 || drag)
        return;
      const box = node.getBoundingClientRect();
      drag = {
        node,
        id: e.pointerId,
        key: node.dataset.key!,
        dx: box.left + box.width / 2 - e.clientX,
        dy: box.top + box.height / 2 - e.clientY,
      };
      physics.grab(drag.key, e.timeStamp);
      node.setPointerCapture(e.pointerId);
      node.classList.add("held");
    },
    options,
  );
  host.addEventListener(
    "pointermove",
    (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const x = e.clientX + drag.dx,
        y = e.clientY + drag.dy;
      physics.move(x, y, e.timeStamp);
      request();
    },
    options,
  );
  host.addEventListener(
    "lostpointercapture",
    (e) => {
      if (drag?.id !== e.pointerId) return;
      physics.drop(e.timeStamp);
      drag?.node.classList.remove("held");
      drag = undefined;
      request();
    },
    options,
  );
  host.addEventListener("dblclick", reset, options);
  host.addEventListener(
    "keydown",
    (e) => {
      const node = e.target;
      if (!(node instanceof HTMLButtonElement)) return;
      if (e.key === "Escape" || e.key === "Enter") {
        reset();
        return;
      }
      if (!e.key.startsWith("Arrow")) return;
      e.stopPropagation();
      e.preventDefault();
      const b = node.getBoundingClientRect();
      physics.grab(node.dataset.key!, e.timeStamp);
      physics.move(
        b.x +
          b.width / 2 +
          (e.key === "ArrowLeft" ? -15 : e.key === "ArrowRight" ? 15 : 0),
        b.y +
          b.height / 2 +
          (e.key === "ArrowUp" ? -45 : e.key === "ArrowDown" ? 15 : 0),
        e.timeStamp + 16,
      );
      physics.drop(e.timeStamp + 16);
      request();
    },
    options,
  );
  return {
    moving: physics.moving,
    dispose() {
      physics.reset();
      controller.abort();
      host.replaceChildren();
    },
    draw(
      name: string,
      w: number,
      h: number,
      mobile: boolean,
      r: number,
      radius: number,
      base: number,
      ry: number,
      turn: number,
      dt: number,
    ) {
      if (name !== title) {
        reset();
        title = name;
        drag = undefined;
        nodes = Array.from(title, (char, j) => {
          const node = document.createElement("button");
          node.textContent = char;
          node.dataset.key = title + "-" + j;
          node.title = "Drag and release to throw · Double-click to reset";
          node.setAttribute(
            "aria-label",
            "Move " + char + " with arrow keys, Enter to reset",
          );
          return node;
        });
        host.replaceChildren(...nodes.filter((n) => n.textContent !== " "));
        metrics();
      }
      const maxWidth = mobile ? Math.min(w * 0.84, h * 0.68) : r * 1.48;
      const arc = mobile ? 0.57 : 0.81,
        sz = Math.min(
          (mobile ? h * 0.076 : h * 0.162) / 110,
          (maxWidth * 1.17) / total,
        );
      const arcRadius = Math.min(radius * 0.91, maxWidth / (2 * Math.sin(arc)));
      const span = Math.min(arc, (total * sz) / (2 * arcRadius));
      physics.prepare(w, Math.round(base + ry * (mobile ? 1.32 : 1.15)));
      physics.step(dt);
      let cursor = 0;
      for (let j = 0; j < nodes.length; j++) {
        const node = nodes[j],
          a = ((cursor + widths[j] / 2) / total - 0.5) * span * 2 + turn;
        cursor += widths[j];
        if (title[j] === " ") continue;
        const homeX = w / 2 + arcRadius * Math.sin(a);
        const homeY = base + ry * (mobile ? 0.9 : 0.81) * Math.cos(a) - sz * 39;
        const pose = physics.place(
          node.dataset.key!,
          homeX,
          homeY,
          Math.max(
            4,
            (widths[j] - 12) * sz * Math.max(0.72, Math.cos(a - turn)),
          ),
          sz * 77,
        );
        const x = pose?.x ?? homeX,
          y = pose?.y ?? homeY;

        node.style.visibility =
          pose || Math.abs(a) < 1.55 ? "visible" : "hidden";
        if (node.style.width !== widths[j] + "px")
          node.style.width = widths[j] + "px";
        node.style.transform =
          "translate3d(" +
          x +
          "px," +
          y +
          "px,0) " +
          (pose
            ? "rotate(" + pose.angle + "rad) scale(" + sz + ")"
            : "matrix(" +
              Math.cos(a) * sz +
              "," +
              (-Math.sin(a) * sz * ry) / radius +
              ",0," +
              sz +
              ",0,0)") +
          " translate(-50%,-50%)";
        const side = pose ? 0 : Math.round(-Math.sin(a) * 14);
        if (node.dataset.side !== String(side)) {
          node.dataset.side = String(side);
          node.style.textShadow = Array.from(
            { length: 10 },
            (_, k) =>
              (side * (k + 1)) / 10 +
              "px " +
              -0.55 * (k + 1) +
              "px var(--edge)",
          ).join(",");
        }
      }
    },
  };
}
