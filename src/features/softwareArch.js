import T from "./threeRuntime";
const {Vector3} = T;

// When a browser cannot create a WebGL context, draw the same indexed
// meshes to a small depth buffer. The raycaster still uses the real scene.
export function softwareArch(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  let image, depth;
  const point = new Vector3(),
    normal = new Vector3();
  const buffers = new WeakMap();
  function draw(mesh, camera) {
    const { position, normal: normals } = mesh.geometry.attributes;
    const indices = mesh.geometry.index.array;
    let vertices = buffers.get(mesh);
    if (!vertices) {
      vertices = new Float32Array(position.count * 4);
      buffers.set(mesh, vertices);
    }
    const { width, height, data } = image;
    const gum = !mesh.userData.n,
      lit = mesh.userData.lit || 0;
    for (let i = 0; i < position.count; i++) {
      point
        .fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrixWorld)
        .project(camera);
      normal
        .fromBufferAttribute(normals, i)
        .transformDirection(mesh.matrixWorld);
      const j = i * 4;
      vertices[j] = (point.x + 1) * width * 0.5;
      vertices[j + 1] = (1 - point.y) * height * 0.5;
      vertices[j + 2] = point.z;
      const face = normal.z < 0 ? -1 : 1;
      const light =
        face * (-0.32 * normal.x + 0.48 * normal.y + 0.81 * normal.z);
      const gloss = Math.pow(
        Math.max(
          0,
          face * (0.95 * normal.z + 0.26 * normal.y - 0.17 * normal.x),
        ),
        28,
      );
      vertices[j + 3] = 0.5 + 0.48 * Math.max(0, light) + 0.22 * gloss;
    }
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 4,
        b = indices[i + 1] * 4,
        c = indices[i + 2] * 4;
      const x = vertices[a],
        y = vertices[a + 1],
        bx = vertices[b] - x,
        by = vertices[b + 1] - y,
        cx = vertices[c] - x,
        cy = vertices[c + 1] - y;
      const det = bx * cy - by * cx;
      if (Math.abs(det) < 0.001) continue;
      const x0 = Math.max(0, Math.ceil(x + Math.min(0, bx, cx))),
        x1 = Math.min(width - 1, x + Math.max(0, bx, cx));
      const y0 = Math.max(0, Math.ceil(y + Math.min(0, by, cy))),
        y1 = Math.min(height - 1, y + Math.max(0, by, cy));
      for (let v = y0; v <= y1; v++)
        for (let u = x0; u <= x1; u++) {
          const p = ((u - x) * cy - (v - y) * cx) / det,
            q = ((v - y) * bx - (u - x) * by) / det,
            r = 1 - p - q;
          if (p < 0 || q < 0 || r < 0) continue;
          const z =
              r * vertices[a + 2] + p * vertices[b + 2] + q * vertices[c + 2],
            k = v * width + u;
          if (z >= depth[k]) continue;
          depth[k] = z;
          const shade =
            r * vertices[a + 3] + p * vertices[b + 3] + q * vertices[c + 3];
          data[k * 4] = gum ? 35 * shade : 240 * shade * (1 - lit);
          data[k * 4 + 1] = gum ? 164 * shade : 36 + shade * (217 - 10 * lit);
          data[k * 4 + 2] = gum
            ? 40 + 158 * shade
            : 75 + shade * (190 - 85 * lit);
          data[k * 4 + 3] = 255;
        }
    }
  }
  return {
    setSize(w, h) {
      const ratio = Math.min(devicePixelRatio, 520 / w, 440 / h);
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      image = ctx.createImageData(canvas.width, canvas.height);
      depth = new Float32Array(image.width * image.height);
    },
    render(scene, camera) {
      if (!image) return;
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      depth.fill(Infinity);
      image.data.fill(0);
      scene.traverse((mesh) => {
        if (mesh.isMesh && mesh.material.isShaderMaterial) draw(mesh, camera);
      });
      ctx.putImageData(image, 0, 0);
    },
    dispose() {
      image = null;
      depth = null;
    },
  };
}
