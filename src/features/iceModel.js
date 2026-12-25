import T from "./threeRuntime";

// Keep projected pixel coordinates aligned with the poster at rest.
export function setup(canvas, photo, mesh) {
  const values = new Uint16Array(mesh),
    count = values[0];
  if (!count || values.length < 3 * count + 4) throw Error("Invalid molar");
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    pos[i] = values[1 + i] / 32 - 605;
    pos[i + 1] = 606 - values[2 + i] / 32;
    pos[i + 2] = values[3 + i] / 32 - 512;
  }
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setIndex(new T.BufferAttribute(values.subarray(1 + 3 * count), 1));
  geo.computeVertexNormals();
  const map = new T.Texture(photo);
  map.needsUpdate = true;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-650, 650, 650, -650, 1, 3600);
  camera.position.z = 2100;
  const material = new T.ShaderMaterial({
    uniforms: { art: { value: map }, light: { value: 0 } },
    vertexShader: `
      varying vec3 N;
      varying vec3 base;
      varying vec3 point;
      void main(){
        N = normalMatrix * normal;
        base = normal;
        point = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 N;
      varying vec3 base;
      varying vec3 point;
      uniform sampler2D art;
      uniform float light;
      void main(){
        vec3 n = normalize(N);
        vec3 ray = reflect(vec3(0.,0.,-1.),n);
        float fresnel = pow(1.-clamp(n.z,0.,1.),3.);
        vec2 uv = (point.xy + vec2(605.,697.))/vec2(1207.,1303.);
        vec4 front = texture2D(art,uv);
        // Refract the crown's blue filaments through the lateral faces.
        vec3 axis = abs(normalize(base));
        float side = smoothstep(.46,.97,axis.x);
        float cap = smoothstep(.44,.96,axis.y);
        vec2 sideUV = vec2(.5+point.z*.00079,.635+point.y*.00039);
        vec2 capUV = vec2(.485,.653)+point.xz*vec2(.00068,.00044);
        vec2 refractUV = .034*n.xy + .012*ray.xy;
        vec3 core = mix(texture2D(art,sideUV+refractUV).rgb,
                        texture2D(art,capUV+refractUV).rgb,cap);
        vec3 ice = mix(vec3(.02,.34,.81),vec3(.48,.92,1.),.5+.5*ray.y);
        float alignment = abs(normalize(base).z);
        float weight = max(side,cap)*smoothstep(.05,.48,n.z-alignment*.85);
        vec3 color = mix(mix(core,ice,.16),front.rgb,front.a*(1.-weight));
        float glint = pow(max(0.,dot(ray,normalize(vec3(-.55+light,.69,.64)))),65.);
        float strip = pow(max(0.,1.-abs(ray.x-.72+.19*ray.y)),30.) * smoothstep(.1,.55,ray.z);
        vec3 edge = vec3(.76,.97,1.);
        color = mix(color,edge,.48*fresnel);
        float arc = smoothstep(.91,1.,1.-abs(ray.y-.83+.2*ray.x));
        color += vec3(.46,.65,.74)*(.64*glint+.56*strip+.36*arc*weight);
        gl_FragColor = vec4(color,1.);
      }`,
  });
  const tooth = new T.Mesh(geo, material);
  scene.add(tooth);
  let width = 0;
  return {
    draw(yaw, pitch, light) {
      const w = Math.min(
        1152,
        Math.max(
          300,
          Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
        ),
      );
      if (width !== w) {
        width = w;
        gl.setSize(w, w, false);
      }
      material.uniforms.light.value = light;
      tooth.rotation.set(pitch, yaw, -0.19, "ZXY");
      gl.render(scene, camera);
    },
    dispose() {
      geo.dispose();
      map.dispose();
      material.dispose();
      gl.dispose();
    },
  };
}
