import { useEffect, useRef } from "react";
import * as THREE from "three";
import { landPoints } from "./land";

const LAND = landPoints(); // computed once per page load

// Approximate country centroids [lat, lon] for the markers. Not a geographic dataset.
export const LATLON: Record<string, [number, number]> = {
  Canada: [56, -106], "United Kingdom": [54, -2], Netherlands: [52.1, 5.3], Germany: [51.2, 10.4], Russia: [61.5, 105],
  "South Korea": [36.5, 127.8], "United States": [39.8, -98.6], Spain: [40.4, -3.7], France: [46.6, 2.2], Italy: [42.8, 12.6],
  Turkey: [39, 35], China: [35.9, 104.2], Japan: [36.2, 138.3], Mexico: [23.6, -102.6], Egypt: [26.8, 30.8],
  "Saudi Arabia": [23.9, 45.1], India: [22, 79], Colombia: [4.6, -74.3], Nigeria: [9.1, 8.7], Kenya: [0, 37.9],
  Singapore: [1.35, 103.8], Brazil: [-14.2, -51.9], "South Africa": [-30.6, 22.9], Australia: [-25.3, 133.8], Argentina: [-38.4, -63.6],
};

const ACCENT = new THREE.Color("#c65d32");
const INK = new THREE.Color("#2b2926");

export function toVec(lat: number, lon: number, r = 1) {
  const phi = ((90 - lat) * Math.PI) / 180, th = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}


/** Draggable 3D globe. With `counts`, each country gets a spike scaled to its count; without, decorative arcs. */
export default function Globe3D({ counts, className = "" }: { counts?: Record<string, number | null>; className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = counts ? 4.3 : 3.6;
    const globe = new THREE.Group();
    globe.rotation.x = 0.35;
    scene.add(globe);

    // Body + atmosphere
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 64), new THREE.MeshBasicMaterial({ color: "#f5f0e6" })));
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(1.08, 64, 64),
      new THREE.ShaderMaterial({
        transparent: true, side: THREE.BackSide, depthWrite: false,
        uniforms: { c: { value: new THREE.Color("#c65d32") } },
        vertexShader: "varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "uniform vec3 c; varying vec3 n; void main(){ float i = pow(0.62 - dot(n, vec3(0,0,1.)), 3.0); gl_FragColor = vec4(c, clamp(i * 1.2, 0., .22)); }",
      }),
    );
    scene.add(glow);

    // Dotted surface (Fibonacci sphere)
    const N = 1800, pts = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), t = i * Math.PI * (3 - Math.sqrt(5));
      pts.set([Math.cos(t) * r, y, Math.sin(t) * r], i * 3);
    }
    const dots = new THREE.BufferGeometry();
    dots.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    globe.add(new THREE.Points(dots, new THREE.PointsMaterial({ color: "#8a857b", size: 0.01, transparent: true, opacity: 0.25 })));

    // Continents (Natural Earth land, 1:110m)
    const landPos = new Float32Array(LAND.length * 3);
    LAND.forEach(([lat, lon], i) => { const v = toVec(lat, lon, 1.003); landPos.set([v.x, v.y, v.z], i * 3); });
    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute("position", new THREE.BufferAttribute(landPos, 3));
    globe.add(new THREE.Points(landGeo, new THREE.PointsMaterial({ color: INK, size: 0.02, transparent: true, opacity: 0.85 })));

    // Latitude rings
    for (const lat of [-60, -30, 0, 30, 60]) {
      const ring = new THREE.EllipseCurve(0, 0, Math.cos((lat * Math.PI) / 180), Math.cos((lat * Math.PI) / 180)).getPoints(96);
      const g = new THREE.BufferGeometry().setFromPoints(ring.map((p) => new THREE.Vector3(p.x, Math.sin((lat * Math.PI) / 180), p.y)));
      globe.add(new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: "#8a857b", transparent: true, opacity: 0.25 })));
    }

    // Country markers / spikes
    const vals = counts ? Object.values(counts).filter((v): v is number => v != null) : [];
    const max = Math.max(1, ...vals);
    const markerMat = new THREE.MeshBasicMaterial({ color: ACCENT });
    for (const [name, [lat, lon]] of Object.entries(LATLON)) {
      const p = toVec(lat, lon, 1.0);
      const n = counts?.[name];
      if (counts && n != null && n > 0) {
        const h = 0.04 + 0.32 * (Math.log1p(n) / Math.log1p(max));
        const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 8), new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.9 }));
        spike.position.copy(p.clone().multiplyScalar(1 + h / 2));
        spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize());
        globe.add(spike);
      }
      const dot = new THREE.Mesh(new THREE.SphereGeometry(counts && n == null ? 0.012 : 0.02, 12, 12), counts && n == null ? new THREE.MeshBasicMaterial({ color: "#8a857b" }) : markerMat);
      dot.position.copy(p);
      globe.add(dot);
    }

    // Animated arcs (decorative, hero only)
    const arcs: { line: THREE.Line; len: number; off: number }[] = [];
    if (!counts) {
      const names = Object.keys(LATLON);
      for (let i = 0; i < 14; i++) {
        const a = toVec(...LATLON[names[(i * 7) % names.length]]), b = toVec(...LATLON[names[(i * 11 + 3) % names.length]]);
        const mid = a.clone().add(b).normalize().multiplyScalar(1 + a.distanceTo(b) * 0.45);
        const curve = new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(60);
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve), new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.75 }));
        globe.add(line);
        arcs.push({ line, len: curve.length, off: i * 9 });
      }
    }

    // Drag to rotate
    let drag = false, lx = 0, ly = 0, vy = still ? 0 : 0.0025;
    const down = (e: PointerEvent) => { drag = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      globe.rotation.y += (e.clientX - lx) * 0.006;
      globe.rotation.x = Math.max(-1, Math.min(1, globe.rotation.x + (e.clientY - ly) * 0.004));
      lx = e.clientX; ly = e.clientY;
    };
    const up = () => { drag = false; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();

    let raf = 0, frame = 0;
    const tick = () => {
      frame++;
      if (!drag) globe.rotation.y += vy;
      for (const a of arcs) a.line.geometry.setDrawRange(0, still ? a.len : Math.floor(((frame + a.off * 10) % 240) / 240 * a.len * 1.6));
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      scene.traverse((o: any) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [counts]);

  return <div ref={host} className={`touch-pan-y cursor-grab active:cursor-grabbing [&>canvas]:block [&>canvas]:size-full ${className}`} aria-hidden />;
}
