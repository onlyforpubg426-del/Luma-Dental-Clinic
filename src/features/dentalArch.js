import { softwareArch } from "./softwareArch";
import { reducedMotion } from "./motionPolicy";
import T from "./threeRuntime";
const { sin, cos, PI, abs, pow, max, min } = Math;
const curve = (x, p) => Math.sign(x) * pow(abs(x), p);
function surface(m, n, f) {
  const count = (m + 1) * n;
  const points = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const indices = new Uint16Array(m * n * 6);
  const angles = Array.from({ length: n }, (_, j) => (2 * PI * j) / n);
  for (let i = 0; i <= m; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j;
      uv[a * 2] = i / m;
      uv[a * 2 + 1] = j / n;
      points.set(f(i / m, angles[j]), a * 3);
      if (i === m) continue;
      const b = i * n + ((j + 1) % n);
      const index = a * 6;
      indices[index] = a;
      indices[index + 1] = indices[index + 3] = b;
      indices[index + 2] = indices[index + 5] = a + n;
      indices[index + 4] = b + n;
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(points, 3));
  g.setAttribute("uv", new T.BufferAttribute(uv, 2));
  g.setIndex(new T.BufferAttribute(indices, 1));
  g.computeVertexNormals();
  return g;
}
// Curved strip lights and a broad softbox in view space. Keep highlights
// independent of the selection tint so enamel stays glossy as it lights up.
function finish(gum) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: gum,
    depthWrite: true,
    uniforms: { lit: { value: 0 } },
    defines: gum ? { RESIN: 1 } : {},
    vertexShader: `
    varying vec3 N,P,L; varying float contact;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      N=normalMatrix*normal; P=p.xyz; L=position; contact=pow(abs(cos(uv.y*6.283185)),6.);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    varying vec3 N,P,L; varying float contact;
    uniform float lit;
    float softbox(vec2 p,vec2 center,vec2 size){
      vec2 d=abs((p-center)/size);
      return exp(-dot(d*d,d*d));
    }
    void main(){
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      vec3 v=normalize(-P);
      float f=clamp(dot(n,v),0.,1.);
      float rim=pow(1.-f,2.4);
      vec2 p=n.xy-v.xy*.42;
      float fill=clamp(dot(n,normalize(vec3(-.46,.72,.85)))*.5+.5,0.,1.);
      float key=softbox(p,vec2(-.32,.39),vec2(.062,.17));
      float strip=softbox(p,vec2(.59,.22),vec2(.037,.32));
      float back=softbox(p,vec2(.08,.80),vec2(.44,.035));
      float bounce=softbox(p,vec2(-.17,-.73),vec2(.49,.043));
      float gleam=key*.72+strip*.49+back*.64+bounce*.29;
      float depth=smoothstep(-5.,3.7,P.z+22.);
      vec3 color;
      float alpha=1.;
      #ifdef RESIN
        float edge=pow(1.-f,.85);
        float caustic=pow(abs(sin(9.*n.y+3.*n.x+L.x*.65)),12.);
        color=mix(vec3(.006,.09,.14),vec3(.09,.41,.58),fill*fill);
        color+=vec3(.02,.13,.20)*caustic*(.2+edge);
        color+=vec3(.11,.27,.27)*edge+vec3(.55,.82,.77)*rim;
        color*=.66+.34*depth;
        color+=vec3(.88,1.,.99)*gleam;
        alpha=.81+.15*rim+.04*fill;
      #else
        float sides=smoothstep(.55,1.,abs(n.x));
        float neck=smoothstep(.68,1.45,abs(L.y));
        float tip=1.-smoothstep(.12,.42,abs(L.y));
        color=mix(vec3(.35,.55,.65),vec3(.94,.977,1.),fill*.83+.13);
        color=mix(color,vec3(.26,.51,.65),neck*.52+sides*.32);
        color=mix(color,vec3(.73,.91,.98),tip*.32);
        color*=.72+.28*depth;
        color*=1.-.20*contact-.08*sides;
        color+=vec3(.12,.15,.145)*softbox(p,vec2(-.23,.16),vec2(.20,.42));
        color=mix(color,vec3(.016,.63,.54)+vec3(.04,.30,.25)*fill,lit);
        color+=vec3(.77,1.,.98)*(gleam*.66+rim*.12+lit*.14*rim);
      #endif
      gl_FragColor=vec4(color,alpha);
    }`,
  });
}
export async function create(canvas, hover, choose, signal) {
  // Share the main thread with touch input while constructing the full meshes.
  let sliceStart = performance.now();
  async function yieldToInput() {
    if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
    else await new Promise((resolve) => setTimeout(resolve, 0));
    signal.throwIfAborted();
    sliceStart = performance.now();
  }
  const mobile = matchMedia("(max-width: 720px), (pointer:coarse)").matches;
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
    : softwareArch(canvas);
  const cancelSetup = () => renderer.dispose();
  signal.addEventListener("abort", cancelSetup, { once: true });
  if (context) renderer.setPixelRatio(min(mobile ? 1.5 : 2, devicePixelRatio));
  const camera = new T.PerspectiveCamera(20, 1, 0.1, 70),
    scene = new T.Scene(),
    root = new T.Group();
  camera.position.z = 22;
  scene.add(root);
  const teeth = [],
    arches = [];
  for (const upper of [true, false]) {
    const arch = new T.Group(),
      sign = upper ? 1 : -1;
    arches.push(arch);
    root.add(arch);
    const widths = upper
      ? [1.09, 0.88, 0.93, 0.9, 0.92, 1.23, 1.17, 1.05]
      : [0.72, 0.76, 0.87, 0.89, 0.94, 1.26, 1.2, 1.12];
    const r = upper ? 3.27 : 3.03,
      total = widths.reduce((a, b) => a + b),
      start = upper ? 3.22 : 2.98;
    function path(s, offset = 0) {
      let t = min(1.48, max(-1.48, s / r)),
        rest = s - r * t;
      return [
        (r + offset) * sin(t) + rest * cos(t),
        start - r + (r + offset) * cos(t) - rest * sin(t),
        t,
      ];
    }
    let centers = [],
      sum = 0;
    widths.forEach((w) => {
      centers.push(sum + w / 2);
      sum += w;
    });
    for (let k = 0; k < 8; k++)
      for (let side of [-1, 1]) {
        if (performance.now() - sliceStart > 7) await yieldToInput();
        const [x, z, t] = path(side * centers[k]),
          w = widths[k],
          front = k < 3;
        const height =
          0.23 +
          (upper
            ? [1.35, 1.2, 1.36, 1.03, 1, 0.9, 0.87, 0.81]
            : [1.16, 1.15, 1.28, 1.03, 1, 0.92, 0.88, 0.83])[k];
        const depth = [0.73, 0.7, 0.88, 1, 1.04, 1.22, 1.19, 1.1][k];
        const geometry = surface(
          context ? (mobile ? 28 : 48) : 14,
          context ? (mobile ? 32 : 56) : 18,
          (u, a) => {
            // Round the neck and flatten the bite surface. Incisors taper to a thin edge.
            const h = (1 - cos(u * PI)) / 2;
            const cap = pow(
              max(0, 1 - pow(abs(2 * h - 1), k === 0 ? 7 : 4.7)),
              front ? 0.23 : 0.27,
            );
            const X = curve(cos(a), front ? 0.72 : 0.8) * cap,
              Z = curve(sin(a), 0.8) * cap;
            const width = front
              ? 0.66 + 0.38 * sin(h * 1.85)
              : 0.81 + 0.22 * sin(h * 2.35);
            // Subtle distal rounding and an offset canine cusp.
            const distal = max(0, side * X);
            const lobe = front ? 0.012 * cos(X * 8) * (1 - abs(X)) * h : 0;
            const cusp = (a, b) =>
              Math.exp(-((X - a) ** 2 * 8 + (Z - b) ** 2 * 9));
            const cusps = front
              ? 0
              : k < 5
                ? cusp(0.04, 0.5) + cusp(-0.1, -0.45)
                : cusp(0.43, 0.42) +
                  cusp(-0.45, 0.44) +
                  cusp(0.38, -0.46) +
                  cusp(-0.4, -0.45);
            const edge = front
              ? (k === 2
                  ? 0.265 * (1 - abs(X + 0.1 * side))
                  : 0.01 * cos(X * 7)) -
                0.075 * distal ** 2
              : 0.2 * cusps;
            const y =
              0.19 +
              height * (1 - h) -
              h ** 4 * edge +
              [0, 0.06, 0.14, 0.09, 0.08, 0.075, 0.07, 0.09][k];
            const bulge = front ? 0.2 * sin(h * PI * 0.92) + 0.12 * h : 0;
            return [
              X * w * 0.5 * width + side * 0.026 * (1 - h),
              sign * y,
              Z * depth * 0.5 * (front ? 1 - 0.65 * h ** 3 : 1) + bulge + lobe,
            ];
          },
        );
        const tooth = new T.Mesh(geometry, finish(false));
        tooth.rotation.set(
          sign * (front ? -0.055 : 0.01),
          t + side * 0.016 * sin(k * 7),
          side * sign * [0.025, 0.052, 0.06, 0.025, 0, 0, 0, 0][k],
          "YXZ",
        );
        tooth.position.set(x, 0, z);
        tooth.userData = {
          n: (upper ? (side < 0 ? 10 : 20) : side < 0 ? 40 : 30) + k + 1,
          lit: 0,
        };
        const glow = new T.Mesh(
          geometry,
          new T.MeshBasicMaterial({
            color: 0x18ffda,
            transparent: true,
            depthWrite: false,
            side: T.BackSide,
            opacity: 0,
          }),
        );
        glow.scale.setScalar(1.085);
        glow.raycast = () => {};
        tooth.add(glow);
        arch.add(tooth);
        teeth.push(tooth);
      }
    await yieldToInput();
    const base = surface(
      context ? (mobile ? 200 : 384) : 112,
      context ? (mobile ? 32 : 60) : 16,
      (u, a) => {
        let s = (u * 2 - 1) * (total + 0.15),
          d = abs(s),
          k = centers.findIndex((v, i) => d < v + widths[i] / 2);
        if (k < 0) k = 7;
        let scallop = cos((2 * PI * (d - centers[k])) / widths[k]),
          cap = min(1, Math.sqrt(max(0, (total + 0.15 - d) * 2)));
        const front = max(0, 1 - d / 4.6);
        const fold = 0.5 + 0.5 * scallop;
        const radius =
          0.49 + 0.22 * min(1, d / 5) + 0.045 * fold + 0.045 * front;
        const wave = 0.035 * cos(d * 2.9) + 0.018 * cos(d * 5.2);
        const bottom = 0.75 + 0.29 * front + 0.21 * fold;
        const top = 2.03 + 0.37 * front + 0.025 * fold + wave;
        const v = curve(sin(a), 0.76);
        const taper = 1 - 0.13 * v + 0.04 * cos(PI * v);
        const [x, z] = path(
          s,
          radius * curve(cos(a), 0.79) * cap * taper - 0.047,
        );
        return [
          x,
          sign * ((bottom + top) / 2 + (v * cap * (top - bottom)) / 2),
          z,
        ];
      },
    );
    arch.add(new T.Mesh(base, finish(true)));
  }
  signal.removeEventListener("abort", cancelSetup);
  canvas.dataset.mode = context ? "webgl" : "software";
  const ray = new T.Raycaster(),
    reduced = reducedMotion();
  let yaw = 0,
    pitch = 0,
    tx = 0,
    ty = 0,
    spread = 0,
    open = 0,
    active = 0,
    chosen = new Set(),
    frame = 0,
    drag = null;
  let lastFrame = 0;
  function paint(now) {
    frame = 0;
    // Keep the easing duration consistent when individual frames take longer.
    const frames = lastFrame ? min(10, (now - lastFrame) * 0.06) : 1;
    const rate = reduced.matches ? 1 : 1 - pow(drag ? 0.38 : context ? 0.73 : 0.52, frames);
    yaw += (tx - yaw) * rate;
    pitch += (ty - pitch) * rate;
    spread += (open - spread) * rate;
    root.rotation.set(pitch, yaw, 0, "YXZ");
    arches[0].position.y = spread;
    arches[1].position.y = -spread;
    const turn = abs(sin(yaw)),
      size =
        4.45 + 1.1 * turn + 0.8 * abs(sin(2 * yaw)) + 0.85 * abs(sin(pitch));
    const aspect = canvas.clientWidth / (canvas.clientHeight || 1),
      scale = max(size, (2.9 + spread + abs(sin(pitch)) * 3.8) * aspect);
    camera.aspect = aspect || 1;
    camera.fov = (2 * Math.atan(scale / (camera.aspect * 20.9)) * 180) / PI;
    camera.updateProjectionMatrix();
    let moving = abs(tx - yaw) + abs(ty - pitch) + abs(open - spread) > 0.001;
    for (let t of teeth) {
      const d = t.userData,
        target = chosen.has(d.n) ? 1 : active === d.n ? 0.47 : 0;
      d.lit += (target - d.lit) * rate;
      if (abs(d.lit - target) > 0.002) moving = true;
      t.material.uniforms.lit.value = d.lit;
      t.scale.setScalar(1 + 0.035 * d.lit);
      t.children[0].visible = d.lit > 0.03;
      t.children[0].material.opacity = 0.36 * d.lit;
    }
    if (aspect) {
      renderer.render(scene, camera);
      if (!canvas.hasAttribute("data-painted")) canvas.dataset.painted = "true";
    }
    lastFrame = moving && aspect ? now : 0;
    if (lastFrame) request();
  }
  let visible = false;
  function request() {
    if (visible && !frame) frame = requestAnimationFrame(paint);
  }
  const visibility = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    { rootMargin: "100px" },
  );
  visibility.observe(canvas);
  const resize = new ResizeObserver(() => {
    if (canvas.clientWidth) {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      request();
    }
  });
  resize.observe(canvas);
  function pick(e) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((e.clientX - b.left) / b.width) * 2 - 1,
        y: 1 - ((e.clientY - b.top) / b.height) * 2,
      },
      camera,
    );
    return ray.intersectObjects(root.children, true)[0]?.object.userData.n || 0;
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, yaw, pitch];
    canvas.style.cursor = "grabbing";
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (drag) {
      let dx = e.clientX - drag[0],
        dy = e.clientY - drag[1];
      if (Math.hypot(dx, dy) > (e.pointerType === "touch" ? 9 : 5))
        drag.moved = true;
      if (drag.moved) {
        tx = drag[2] + (dx * 5) / canvas.clientWidth;
        if (e.pointerType !== "touch")
          ty = max(-1.24, min(1.24, drag[3] + dy * 0.009));
        active = 0;
        request();
      }
    } else {
      const next = pick(e);
      if (next === active) return;
      active = next;
      hover(active);
      canvas.style.cursor = active ? "pointer" : "grab";
      request();
    }
  };
  canvas.onpointerup = (e) => {
    if (!e.isPrimary) return;
    if (drag && !drag.moved) {
      let n = pick(e);
      if (n) choose(n);
    }
    drag = null;
    canvas.style.cursor = "grab";
    active = 0;
    request();
  };
  canvas.onpointercancel = () => {
    drag = null;
  };
  canvas.onpointerleave = () => {
    active = 0;
    hover(0);
    request();
  };
  return {
    dispose() {
      visibility.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      for (const key of ["down", "move", "up", "cancel", "leave"])
        canvas["onpointer" + key] = null;
      scene.traverse((o) => {
        o.geometry?.dispose();
        for (const m of [o.material].flat()) m?.dispose();
      });
      renderer.dispose();
    },
    update(set) {
      chosen = set;
      request();
    },
    move(action) {
      if (action === "Front") {
        tx = Math.round(yaw / (2 * PI)) * 2 * PI;
        ty = 0;
        open = 0;
      } else if (action === "Open") {
        open = open ? 0 : 1;
        ty = open ? 0.3 : 0;
      } else tx += action === "Left" ? -PI / 4 : PI / 4;
      request();
    },
  };
}
