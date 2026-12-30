import T from "./threeRuntime";

const { sin, cos, PI, pow, abs, sign } = Math;
const curve = (x) => sign(x) * pow(abs(x), 0.57);
function ramp(x, a, b) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Rounded rectangular crowns with a tapered neck and four shallow cusps.
// The same vertex layout lets the implant crown flow into the arch.
function enamel() {
  const geo = new T.SphereGeometry(1, 48, 32);
  const v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = curve(v.getX(i)),
      y = curve(v.getY(i)),
      z = curve(v.getZ(i));
    const neck = 0.92 + 0.1 * y;
    v.setXYZ(
      i,
      x * neck,
      y + 0.18 * Math.max(0, y) * (x * x + z * z - 0.6),
      z * neck,
    );
  }
  geo.computeVertexNormals();
  return geo;
}

// A studio reflection, an inner blue band and a thin Fresnel rim. No extra
// framebuffer or HDR texture is required on phones.
function finish(base, shine, alpha = 1, texture = null) {
  return new T.ShaderMaterial({
    transparent: alpha < 1,
    uniforms: {
      base: { value: new T.Color(base) },
      shine: { value: new T.Color(shine) },
      opacity: { value: alpha },
      art: { value: texture },
    },
    vertexShader: `
      varying vec3 n;
      varying vec3 p;
      void main(){
        n=normalMatrix*normal;
        vec4 pos=modelViewMatrix*vec4(position,1.);
        p=pos.xyz;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader: `
      uniform vec3 base,shine;
      uniform float opacity;
      uniform sampler2D art;
      varying vec3 n,p;
      void main(){
        vec3 N=normalize(n);
        float edge=1.-abs(N.z);
        float band=sin(7.*N.y+2.*N.x+1.5*p.x);
        vec3 c=mix(base,shine,clamp(.22+.24*band+.26*N.y+.42*edge,0.,1.));
        ${
          texture
            ? `
          vec2 uv=vec2(.49,.65)+.185*N.xy+.075*p.xy;
          vec4 caustic=texture2D(art,uv);
          c=mix(c,pow(caustic.rgb,vec3(2.2)),.72*caustic.a);
        `
            : ""
        }
        float strip=abs(N.x+.28*N.y+.06*p.x+.45);
        float key=pow(max(dot(N,normalize(vec3(-.56,.65,.55))),0.),24.);
        c+=shine*pow(edge,2.)+.9*key+.7*(1.-smoothstep(.008,.07,strip))*smoothstep(-.1,.4,N.y);
        c=mix(c,vec3(1.),.86*smoothstep(.46,.79,edge));
        gl_FragColor=vec4(c,opacity);
        #include <colorspace_fragment>
      }`,
  });
}

export function createModels(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  camera.position.z = 8;
  const scene = new T.Scene(),
    root = new T.Group();
  scene.add(root);
  const image = document.querySelector(".iceArt img");
  const texture = image?.naturalWidth ? new T.Texture(image) : null;
  if (texture) texture.needsUpdate = true;
  const blue = finish(0x003591, 0x24bcff, 1, texture),
    ice = finish(0x208fd4, 0xb9f6ff, 0.76),
    porcelain = finish(0x74b4ef, 0xffffff),
    steel = finish(0x193c69, 0xe5f3ff),
    gold = finish(0xb76616, 0xffeb8a);
  const crown = enamel(),
    ball = new T.SphereGeometry(1, 24, 18),
    post = new T.CylinderGeometry(0.265, 0.15, 1.1, 48),
    ring = new T.TorusGeometry(1, 0.105, 10, 48);
  function part(parent, geo, material, x, y, z, w = 1, h = w, d = w) {
    const m = new T.Mesh(geo, material);
    parent.add(m);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  const screw = new T.Group();
  root.add(screw);
  part(screw, post, steel, 0, 0, 0);
  part(screw, ball, steel, 0, -0.52, 0, 0.15, 0.11, 0.15);
  for (let i = 0; i < 10; i++) {
    const r = 0.18 + i * 0.014;
    part(screw, ring, steel, 0, -0.46 + i * 0.108, 0, r).rotation.x =
      PI / 2 + 0.095;
  }
  const connector = part(root, post, steel, 0, 0, 0, 0.97, 0.39, 0.97);
  const morph = crown.clone();
  const cap = part(root, morph, blue, 0, 0, 0);
  cap.frustumCulled = false;
  // Unroll the crown across a horseshoe. The vertical cusps become the
  // scalloped top of the tray before its separate impressions take over.
  const source = crown.attributes.position;
  const traySurface = source.clone();
  for (let i = 0; i < source.count; i++) {
    const a = source.getX(i) * 1.59;
    const radius = 1.49 + 0.22 * source.getZ(i);
    const y = source.getY(i) * (0.34 - 0.042 * cos(a * 24));
    const z = radius * cos(a) - 0.83;
    traySurface.setXYZ(
      i,
      radius * sin(a),
      y * cos(0.52) - z * sin(0.52),
      z * cos(0.52) + y * sin(0.52),
    );
  }
  let lastFlow = -1;
  function morphCrown(t) {
    if (t === lastFlow) return;
    lastFlow = t;
    const points = morph.attributes.position;
    for (let i = 0; i < points.count; i++) {
      points.setXYZ(
        i,
        0.79 * source.getX(i) * (1 - t) + traySurface.getX(i) * t,
        0.61 * source.getY(i) * (1 - t) + traySurface.getY(i) * t,
        0.73 * source.getZ(i) * (1 - t) + traySurface.getZ(i) * t,
      );
    }
    points.needsUpdate = true;
    morph.computeVertexNormals();
  }
  const arch = new T.Group();
  root.add(arch);
  const units = Array.from({ length: 12 }, (_, i) => {
    const group = new T.Group();
    arch.add(group);
    const tooth = part(group, crown, porcelain, 0, 0, 0, 0.232, 0.37, 0.23);
    const bracket = part(group, crown, steel, 0, 0, 0.245, 0.108, 0.095, 0.05);
    const wire = part(group, ball, steel, 0, 0, 0.29, 0.26, 0.023, 0.026);
    const shell = part(group, crown, ice, 0, 0, 0.052, 0.256, 0.41, 0.24);
    return { group, tooth, bracket, wire, shell };
  });
  // The continuous tray floor joins the individual aligner impressions.
  const floor = part(
    arch,
    new T.TorusGeometry(1.49, 0.185, 16, 80, PI),
    ice,
    0,
    -0.26,
    -0.83,
    1,
    1.18,
    0.72,
  );
  floor.rotation.x = PI / 2;
  const molar = new T.Group();
  root.add(molar);
  const body = part(molar, crown, blue, 0, 0.52, 0, 0.89, 0.71, 0.75);
  const roots = [-1, 1].map((k) => {
    const m = part(molar, ball, blue, k * 0.43, -0.45, 0, 0.32, 0.98, 0.39);
    m.rotation.z = k * 0.16;
    return m;
  });
  const filling = part(molar, ball, gold, 0, 1.16, 0, 0.43, 0.14, 0.46);
  const canal = part(molar, ball, gold, 0, 0.43, 0.72, 0.41, 0.15, 0.06);
  const nerves = [-1, 1].map((k) => {
    const m = part(
      molar,
      ball,
      gold,
      k * 0.31,
      -0.21,
      0.42,
      0.055,
      0.85,
      0.055,
    );
    m.rotation.z = k * 0.24;
    return m;
  });
  const halo = part(molar, ring, ice, 0, 0, 0, 1.18);
  const lens = part(molar, ring, steel, 0.28, 0.47, 1, 0.56);
  const handle = part(molar, ball, steel, 0.95, -0.24, 1, 0.079, 0.51, 0.079);
  handle.rotation.z = 0.76;
  const sparkle = Array.from({ length: 6 }, (_, i) =>
    part(
      molar,
      ball,
      porcelain,
      cos((i * PI) / 3) * 1.11,
      sin((i * PI) / 3) * 0.96 + 0.41,
      0.5,
      0.077,
      0.11,
      0.077,
    ),
  );
  function show(id, progress, angle) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || renderer.getContext().isContextLost()) return;
    const pixel = Math.min(devicePixelRatio, 1.65, 900 / Math.max(w, h));
    if (
      canvas.width !== Math.floor(w * pixel) ||
      canvas.height !== Math.floor(h * pixel)
    ) {
      renderer.setSize(Math.floor(w * pixel), Math.floor(h * pixel), false);
      camera.right = 2 * Math.max(1, w / h);
      camera.left = -camera.right;
      camera.top = 2 * Math.max(1, h / w);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
    }
    const story = progress !== null;
    const p = progress ?? (id === 6 ? 0.19 : 1);
    const flow = story ? ramp(p, 0.24, 0.46) : id === 6 ? 0 : 1;
    const assemble = story ? ramp(p, 0, 0.21) : 1;
    const archMode = [4, 5, 8, 10, 11].includes(id);
    root.rotation.set(
      0.19,
      angle + (story ? 0.44 * sin(2 * PI * p) : -0.18),
      -0.08,
    );
    screw.visible = connector.visible = cap.visible = flow < 1;
    const scale = Math.max(0.001, 1 - flow);
    screw.position.y = -0.97 + 0.32 * assemble + 0.58 * flow;
    screw.scale.setScalar(scale);
    connector.position.y = -0.035 + 0.075 * assemble;
    connector.scale.set(0.96 * scale, 0.39 * scale, 0.96 * scale);
    cap.position.y = (1.08 - 0.36 * assemble) * (1 - flow);
    if (cap.visible) morphCrown(flow);
    arch.visible = flow > 0.78 && (story || archMode);
    if (arch.visible) {
      const tray = id === 11 || flow < 1;
      const reveal = story ? ramp(p, 0.64, 0.95) : id === 4 ? 0 : 1;
      floor.visible = tray;
      arch.rotation.x = tray ? 0.52 : 0.06;
      arch.scale.setScalar((0.85 + 0.15 * flow) * (tray ? 1 : 0.88));
      units.forEach(({ group, tooth, bracket, wire, shell }, i) => {
        const a = (i - 5.5) * 0.26;
        group.position.set(
          1.49 * sin(a),
          0.21 * (1 - cos(a)),
          1.76 * cos(a) - 0.83,
        );
        group.rotation.y = a;
        group.scale.setScalar(0.25 + 0.75 * ramp(flow, 0.78, 1));
        group.visible = id !== 8 || (i >= 4 && i <= 7);
        tooth.visible = !tray;
        tooth.material = id === 10 || id === 8 || id === 4 ? blue : porcelain;
        shell.visible =
          tray || ((id === 4 || (story && id === 5)) && i >= 3 && i <= 8);
        shell.material = tray ? ice : porcelain;
        shell.position.z = tray
          ? 0.052
          : 0.075 + (1 - reveal) * (0.46 + 0.13 * cos(i * 2));
        shell.scale.z = tray ? 0.24 : 0.17;
        bracket.visible = wire.visible = id === 10;
      });
    }
    molar.visible = !story && !archMode && id !== 6;
    if (molar.visible) {
      body.material = id === 3 || id === 7 ? porcelain : id === 9 ? ice : blue;
      body.position.y = id === 7 ? 0.95 : 0.52;
      molar.scale.setScalar(id === 14 ? 0.75 : 1);
      molar.rotation.z = id === 13 ? 0.76 : 0;
      molar.position.y = id === 12 ? 0.28 : 0;
      filling.visible = id === 2;
      halo.visible = id === 15 || id === 12;
      halo.position.y = id === 12 ? -1.1 : 0.2;
      halo.rotation.x = 1.11;
      lens.visible = handle.visible = id === 0;
      canal.visible = id === 9;
      nerves.forEach((m) => (m.visible = id === 9));
      roots.forEach((m) => (m.material = id === 9 ? ice : blue));
      sparkle.forEach((m, i) => {
        m.visible = id === 1 || id === 3 || id === 14;
        m.material = id === 1 ? ice : id === 14 ? gold : porcelain;
        m.scale.y = id === 3 && i % 2 === 0 ? 0.24 : 0.09;
      });
    }
    renderer.render(scene, camera);
  }
  return {
    show,
    lost: () => renderer.getContext().isContextLost(),
    dispose() {
      const geometries = new Set();
      scene.traverse((item) => {
        if (item.geometry) geometries.add(item.geometry);
      });
      geometries.forEach((g) => g.dispose());
      [blue, ice, steel, porcelain, gold].forEach((m) => m.dispose());
      texture?.dispose();
      renderer.dispose();
    },
  };
}
