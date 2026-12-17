// "The Vault" — real product photos on a concave cylindrical wall. Drag or scroll to turn; click to open.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { img } from '../lib/media';

const R = 7.2;

const vert = /* glsl */ `
  uniform float uRadius;
  uniform float uVel;
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    vUv = uv;
    vec3 p = position;
    float a = p.x / uRadius;
    p.z = uRadius * (1.0 - cos(a));
    p.x = uRadius * sin(a);
    p.y += uVel * 0.6 * (p.x * p.x) * 0.06;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vEdge = clamp(abs(world.x) / 7.0, 0.0, 1.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uPlane;
  uniform vec2 uImage;
  uniform float uHover;
  uniform float uVel;
  uniform float uFocus;
  uniform float uReady;
  varying vec2 vUv;
  varying float vEdge;
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    vec2 ratio = vec2(
      min((uPlane.x / uPlane.y) / (uImage.x / uImage.y), 1.0),
      min((uPlane.y / uPlane.x) / (uImage.y / uImage.x), 1.0)
    );
    vec2 uv = vec2(vUv.x * ratio.x + (1.0 - ratio.x) * 0.5, vUv.y * ratio.y + (1.0 - ratio.y) * 0.5);
    uv = (uv - 0.5) * (1.0 - 0.07 * uHover) + 0.5;
    float s = clamp(uVel, -1.0, 1.0) * 0.012;
    vec3 col = vec3(texture2D(uTex, uv + vec2(s, 0.0)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(s, 0.0)).b);
    col *= mix(0.45, 1.0, uFocus);
    col = mix(col, col * vec3(0.85, 0.95, 0.92), (1.0 - uFocus) * 0.35);
    float d = rbox(vUv - 0.5, vec2(0.5), 0.025);
    float alpha = (1.0 - smoothstep(-0.002, 0.002, d)) * uReady;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

function Panel({ item, index, count, width, height, state, onPick, onHover }) {
  const mat = useRef();
  const hover = useRef(0);
  const target = useRef(0);
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(img(item.id), (tx) => {
      if (!mat.current) return;
      mat.current.uniforms.uImage.value.set(tx.image.width, tx.image.height);
      mat.current.uniforms.uReady.value = 1;
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [item.id]);
  useEffect(() => () => tex.dispose(), [tex]);
  const uniforms = useMemo(
    () => ({
      uTex: { value: tex },
      uRadius: { value: R },
      uPlane: { value: new THREE.Vector2(width, height) },
      uImage: { value: new THREE.Vector2(1, 1) },
      uHover: { value: 0 },
      uVel: { value: 0 },
      uFocus: { value: 0 },
      uReady: { value: 0 },
    }),
    [tex, width, height],
  );
  const step = (Math.PI * 2) / count;
  useFrame(() => {
    if (!mat.current) return;
    hover.current += (target.current - hover.current) * 0.1;
    const u = mat.current.uniforms;
    u.uHover.value = hover.current;
    u.uVel.value = state.current.vel;
    // focus = how close this panel is to the front of the view
    let a = (state.current.angle - index * step) % (Math.PI * 2);
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;
    u.uFocus.value = Math.max(0, 1 - Math.abs(a) / (step * 1.15));
  });
  return (
    <group rotation={[0, -index * step, 0]}>
      <mesh
        position={[0, 0, -R]}
        onPointerOver={(e) => (e.stopPropagation(), (target.current = 1), onHover(true))}
        onPointerOut={() => ((target.current = 0), onHover(false))}
        onClick={(e) => e.delta < 6 && onPick(item.id)}>
        <planeGeometry args={[width, height, 48, 1]} />
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vert} fragmentShader={frag} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Rig({ state, items, onFocus, ring, progressRef }) {
  const last = useRef(-1);
  useFrame((_, dt) => {
    const s = state.current;
    s.scroll = (progressRef?.current || 0) * Math.PI * 2 * 0.75;
    const target = s.drag + s.scroll;
    const prev = s.angle;
    s.angle += (target - s.angle) * Math.min(1, dt * 6);
    const v = (s.angle - prev) / Math.max(dt, 1e-3);
    s.vel += (THREE.MathUtils.clamp(v * 0.35, -1, 1) - s.vel) * 0.12;
    if (ring.current) ring.current.rotation.y = s.angle;
    const step = (Math.PI * 2) / items.length;
    const idx = ((Math.round(s.angle / step) % items.length) + items.length) % items.length;
    if (idx !== last.current) {
      last.current = idx;
      onFocus(idx);
    }
  });
  return null;
}

export default function Vault({ items, progressRef, onFocus, onPick }) {
  const state = useRef({ angle: 0, drag: 0, scroll: 0, vel: 0 });
  const wrap = useRef();
  const ring = useRef();
  const [visible, setVisible] = useState(true);
  const [hovering, setHovering] = useState(false);
  const count = items.length;
  const step = (Math.PI * 2) / count;
  const width = 2 * R * Math.sin(step / 2) * 0.8;
  const height = width * 1.3;

  useEffect(() => {
    const el = wrap.current;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    let down = null;
    const pd = (e) => (down = { x: e.clientX, a: state.current.drag });
    const pm = (e) => {
      if (!down) return;
      state.current.drag = down.a - ((e.clientX - down.x) / el.clientWidth) * Math.PI * 0.9;
    };
    const pu = () => {
      if (down) state.current.drag = Math.round((state.current.drag + state.current.scroll) / step) * step - state.current.scroll;
      down = null;
    };
    el.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    return () => {
      io.disconnect();
      el.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
    };
  }, [step]);

  const nudge = (dir) => {
    state.current.drag += dir * step;
  };

  return (
    <div className={`vault-gl ${hovering ? 'hovering' : ''}`} ref={wrap} data-cursor={hovering ? 'View' : 'Drag'}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 0.001], fov: 52, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
        <group ref={ring}>
          {items.map((it, i) => (
            <Panel key={it.id} item={it} index={i} count={count} width={width} height={height} state={state} onPick={onPick} onHover={setHovering} />
          ))}
        </group>
        <Rig state={state} items={items} onFocus={onFocus} ring={ring} progressRef={progressRef} />
      </Canvas>
      <div className="vault-nav">
        <button onClick={() => nudge(-1)} aria-label="Previous piece">
          ←
        </button>
        <button onClick={() => nudge(1)} aria-label="Next piece">
          →
        </button>
      </div>
    </div>
  );
}
