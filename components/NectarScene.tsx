import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const DAY_PLATE =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_151305_25ef1f45-0886-491c-a7a8-81e296402d5a.png&w=2400&q=85';
const POND_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261104_160514_d8369d6e-d8ba-4532-9751-b32e0c8aaf75.mp4';
const NIGHT_PLATE =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_151304_3b7ab857-b4c2-4f5a-8d7f-e1ec429185a5.png&w=2400&q=85';
const KOI_GLB =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261104_151843_47d87652-1c40-465c-b0d6-cd94c22a9d3e.glb';

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / Math.max(b - a, 1e-5)));
  return t * t * (3 - 2 * t);
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface Pose {
  id: string;
  offsetFactor: number;
  x: number;
  y: number;
  s: number;
  yaw: number;
  pitch: number;
  roll: number;
  mx: number;
  my: number;
  ms: number;
}

/* Exact 6-pose scroll choreography from Nectarline §11 */
const POSES: Pose[] = [
  { id: 'hero', offsetFactor: 0, x: 0.02, y: 0.16, s: 0.72, yaw: 0.18, pitch: -0.92, roll: 0.05, mx: 0.12, my: 0.38, ms: 0.46 },
  { id: 'studio', offsetFactor: 0.2, x: -0.66, y: -0.6, s: 0.42, yaw: 0.5, pitch: 0.2, roll: -0.1, mx: 0.42, my: -0.72, ms: 0.3 },
  { id: 'dash', offsetFactor: 0.0, x: 0.5, y: -0.5, s: 0.46, yaw: -0.35, pitch: 0.32, roll: 0.1, mx: -0.35, my: -0.74, ms: 0.3 },
  { id: 'packs', offsetFactor: 0.3, x: 0.4, y: -0.78, s: 0.5, yaw: 0.55, pitch: -0.05, roll: 0.08, mx: 0.38, my: -0.74, ms: 0.3 },
  { id: 'uses', offsetFactor: 0.3, x: -0.42, y: -0.42, s: 0.6, yaw: 3.0, pitch: 0.12, roll: -0.06, mx: -0.3, my: -0.76, ms: 0.32 },
  { id: 'end', offsetFactor: 0.0, x: -0.7, y: 0.56, s: 0.48, yaw: 0.3, pitch: -0.14, roll: 0.05, mx: 0.3, my: -0.74, ms: 0.32 },
];

interface NectarSceneProps {
  mode?: 'home' | 'subpage';
}

const SUB_POSES = [
  { p: 0, x: 0.56, y: 0.32, s: 0.36, yaw: 2.75, pitch: -0.18, roll: -0.05 },
  { p: 0.5, x: -0.58, y: -0.1, s: 0.34, yaw: 0.35, pitch: 0.12, roll: 0.06 },
  { p: 1, x: 0.52, y: -0.42, s: 0.36, yaw: 2.85, pitch: -0.1, roll: -0.04 },
];

const NectarScene: React.FC<NectarSceneProps> = ({ mode = 'home' }) => {
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const dayRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pondCanvasRef = useRef<HTMLCanvasElement>(null);
  const deepSeaCanvasRef = useRef<HTMLCanvasElement>(null);
  const koiCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { u: 0.5, v: 0.5, tx: 0, ty: 0, inside: false };
    const depthState = { depth: 0, y: 0, toMid: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointer.u = e.clientX / w;
      pointer.v = 1 - e.clientY / h;
      pointer.tx = pointer.u * 2 - 1;
      pointer.ty = pointer.v * 2 - 1;
      pointer.inside = true;
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.tx = 0;
      pointer.ty = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    /* Scroll crossfade between Lotus Pond (Surface), Deep-Sea Descent, and Abyssal Floor */
    let toMid = 0;
    const updateCrossfade = () => {
      const h = window.innerHeight || 900;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const scrollProgress = Math.max(0, Math.min(1, y / maxScroll));
      const isHome = modeRef.current === 'home';

      if (!isHome) {
        toMid = 1;
        depthState.toMid = 1;
        depthState.y = y;
        depthState.depth = 0.28 + scrollProgress * 0.72;
        const toNight = smoothstep(0.55, 1.0, scrollProgress) * 0.72 + 0.16;

        if (dayRef.current) {
          dayRef.current.style.opacity = '0';
          dayRef.current.style.transform = 'none';
        }
        if (midRef.current) {
          midRef.current.style.opacity = String(1 - toNight * 0.55);
        }
        if (nightRef.current) {
          nightRef.current.style.opacity = String(toNight);
        }
        const vid = videoRef.current;
        if (vid && !vid.paused) vid.pause();
        return;
      }

      toMid = smoothstep(0.15 * h, 1.05 * h, y);
      depthState.toMid = toMid;
      depthState.y = y;
      depthState.depth = scrollProgress;

      const endEl = document.getElementById('end');
      const endTop = endEl ? endEl.offsetTop : document.documentElement.scrollHeight - h;
      const toNight = smoothstep(endTop - 1.1 * h, endTop - 0.1 * h, y);

      if (dayRef.current) {
        dayRef.current.style.opacity = String(1 - toMid);
        dayRef.current.style.transform = reducedMotion
          ? 'none'
          : `scale(${(1 + 0.08 * toMid).toFixed(4)}) translateY(${(-0.06 * y).toFixed(1)}px)`;
      }
      if (midRef.current) {
        midRef.current.style.opacity = String(toMid * (1 - toNight));
      }
      if (nightRef.current) {
        nightRef.current.style.opacity = String(toNight);
      }

      const vid = videoRef.current;
      if (vid && !reducedMotion) {
        if (toMid < 0.999) {
          if (vid.paused) void vid.play().catch(() => {});
        } else if (!vid.paused) {
          vid.pause();
        }
      }
    };

    window.addEventListener('scroll', updateCrossfade, { passive: true });
    window.addEventListener('resize', updateCrossfade);
    updateCrossfade();
    const modeSyncInterval = window.setInterval(updateCrossfade, 250);

    /* Layer 1: WebGL 1 Hover-Ripple Lens for Lotus Pond Video (§9) */
    let pondRaf = 0;
    const pondCanvas = pondCanvasRef.current;
    const vid = videoRef.current;

    if (pondCanvas && vid && !reducedMotion) {
      const gl = pondCanvas.getContext('webgl', { alpha: false, antialias: false });
      if (gl) {
        const vs = `
          attribute vec2 aPos;
          varying vec2 vUv;
          void main(){
            vUv = aPos * 0.5 + 0.5;
            gl_Position = vec4(aPos, 0.0, 1.0);
          }`;
        const fs = `
          precision mediump float;
          varying vec2 vUv;
          uniform sampler2D uTex;
          uniform vec2 uMouse;
          uniform vec2 uScale;
          uniform vec2 uTilt;
          uniform float uTime;
          uniform float uPresence;

          vec2 mapUv(vec2 uv){
            return (uv - 0.5) * uScale + 0.5 + uTilt;
          }

          void main(){
            float dist = distance(vUv, uMouse);
            float ripple = sin(dist * 20.0 - uTime * 5.0) * 0.006;
            float strength = smoothstep(0.2, 0.0, dist) * uPresence;
            vec2 offset = normalize(vUv - uMouse + 1e-5) * ripple * strength;

            float r = texture2D(uTex, mapUv(vUv + offset + vec2(0.005, 0.0) * strength)).r;
            float g = texture2D(uTex, mapUv(vUv + offset)).g;
            float b = texture2D(uTex, mapUv(vUv + offset - vec2(0.005, 0.0) * strength)).b;

            // Gentle cool crystal-blue shift while preserving luminous lotuses
            vec3 col = vec3(r * 0.88, g * 0.98, min(1.0, b * 1.12));
            gl_FragColor = vec4(col, 1.0);
          }`;

        const compile = (type: number, src: string) => {
          const sh = gl.createShader(type);
          if (!sh) return null;
          gl.shaderSource(sh, src);
          gl.compileShader(sh);
          return sh;
        };

        const prog = gl.createProgram();
        const vsh = compile(gl.VERTEX_SHADER, vs);
        const fsh = compile(gl.FRAGMENT_SHADER, fs);
        if (prog && vsh && fsh) {
          gl.attachShader(prog, vsh);
          gl.attachShader(prog, fsh);
          gl.linkProgram(prog);
        }

        if (prog && gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );
          const aPos = gl.getAttribLocation(prog, 'aPos');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

          const uMouse = gl.getUniformLocation(prog, 'uMouse');
          const uScale = gl.getUniformLocation(prog, 'uScale');
          const uTilt = gl.getUniformLocation(prog, 'uTilt');
          const uTime = gl.getUniformLocation(prog, 'uTime');
          const uPresence = gl.getUniformLocation(prog, 'uPresence');

          const resizePond = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            pondCanvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
            pondCanvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
            gl.viewport(0, 0, pondCanvas.width, pondCanvas.height);
          };
          resizePond();
          window.addEventListener('resize', resizePond);

          let videoPlayed = false;
          const onPlaying = () => {
            videoPlayed = true;
            pondCanvas.style.opacity = '1';
          };
          vid.addEventListener('playing', onPlaying);
          void vid.play().catch(() => {
            vid.style.opacity = '1';
          });

          let presence = 0;
          let tx = 0;
          let ty = 0;
          let last = performance.now();
          const t0 = last;

          const drawPond = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            const kPres = 1 - Math.exp(-6 * dt);
            presence += ((pointer.inside ? 1 : 0) - presence) * kPres;

            const kTilt = 1 - Math.exp(-dt / 0.1);
            tx += (pointer.tx - tx) * kTilt;
            ty += (pointer.ty - ty) * kTilt;

            if (
              !document.hidden &&
              document.documentElement.dataset.demoModalOpen !== '1' &&
              videoPlayed &&
              !vid.paused &&
              vid.readyState >= 2 &&
              toMid < 0.999
            ) {
              const A = pondCanvas.width / Math.max(1, pondCanvas.height);
              const V = (vid.videoWidth || 1276) / Math.max(1, vid.videoHeight || 720);
              const sx = (A > V ? 1 : A / V) * 0.975;
              const sy = (A > V ? V / A : 1) * 0.975;

              gl.bindTexture(gl.TEXTURE_2D, tex);
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid);

              gl.uniform2f(uMouse, pointer.u, pointer.v);
              gl.uniform2f(uScale, sx, sy);
              gl.uniform2f(uTilt, tx * 0.009 * sx, ty * 0.009 * sy);
              gl.uniform1f(uTime, (now - t0) / 1000);
              gl.uniform1f(uPresence, presence);
              gl.drawArrays(gl.TRIANGLES, 0, 6);
            }

            pondRaf = requestAnimationFrame(drawPond);
          };
          pondRaf = requestAnimationFrame(drawPond);

          (pondCanvas as HTMLCanvasElement & { _cleanup?: () => void })._cleanup = () => {
            cancelAnimationFrame(pondRaf);
            window.removeEventListener('resize', resizePond);
            vid.removeEventListener('playing', onPlaying);
          };
        } else {
          vid.style.opacity = '1';
          void vid.play().catch(() => {});
        }
      } else {
        vid.style.opacity = '1';
        void vid.play().catch(() => {});
      }
    } else if (vid && reducedMotion) {
      vid.removeAttribute('src');
    }

    /* Layer 2: Deep-Sea Descent Canvas (Volumetric Rays, Marine Snow, Bioluminescence, Bubbles) */
    let deepSeaRaf = 0;
    let deepSeaCleanup: (() => void) | null = null;
    const deepSeaCanvas = deepSeaCanvasRef.current;

    if (deepSeaCanvas) {
      const ctx = deepSeaCanvas.getContext('2d');
      if (ctx) {
        let dsW = window.innerWidth || 1280;
        let dsH = window.innerHeight || 800;
        let dsDpr = Math.min(window.devicePixelRatio || 1, 1.25);

        const resizeDeepSea = () => {
          dsW = window.innerWidth || 1280;
          dsH = window.innerHeight || 800;
          dsDpr = Math.min(window.devicePixelRatio || 1, 1.25);
          deepSeaCanvas.width = Math.max(1, Math.floor(dsW * dsDpr));
          deepSeaCanvas.height = Math.max(1, Math.floor(dsH * dsDpr));
          ctx.setTransform(dsDpr, 0, 0, dsDpr, 0, 0);
        };
        resizeDeepSea();
        window.addEventListener('resize', resizeDeepSea);

        // Deterministic pseudo-random helper for consistent distribution
        let seed = 4219;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };

        // Pre-render 3 bioluminescent glow sprites once (avoids 28 radial gradient allocations per frame)
        const bioHues = ['56, 189, 248', '34, 211, 238', '96, 165, 250'];
        const bioSprites = bioHues.map((hue) => {
          const c = document.createElement('canvas');
          c.width = 48;
          c.height = 48;
          const gCtx = c.getContext('2d');
          if (gCtx) {
            const g = gCtx.createRadialGradient(24, 24, 0, 24, 24, 24);
            g.addColorStop(0, 'rgba(224, 242, 254, 0.88)');
            g.addColorStop(0.35, `rgba(${hue}, 0.52)`);
            g.addColorStop(1, `rgba(${hue}, 0)`);
            gCtx.fillStyle = g;
            gCtx.fillRect(0, 0, 48, 48);
          }
          return c;
        });

        // Marine snow & bioluminescent plankton particles
        const motes = Array.from({ length: 110 }, (_, i) => {
          const isBio = i < 28;
          const rHue = rand();
          return {
            x: rand(),
            y: rand(),
            z: 0.25 + rand() * 0.85,
            r: isBio ? 1.4 + rand() * 2.4 : 0.6 + rand() * 1.4,
            driftX: (rand() - 0.5) * 0.008,
            driftY: isBio ? -(0.004 + rand() * 0.008) : 0.002 + rand() * 0.006,
            phase: rand() * Math.PI * 2,
            pulseSpeed: 0.6 + rand() * 1.4,
            isBio,
            hueIdx: rHue < 0.55 ? 0 : rHue < 0.85 ? 1 : 2,
          };
        });

        // Delicate rising micro-bubbles
        const bubbles = Array.from({ length: 18 }, () => ({
          x: rand(),
          y: rand(),
          z: 0.4 + rand() * 0.6,
          r: 1.5 + rand() * 3.2,
          riseSpeed: 0.012 + rand() * 0.018,
          wobbleAmp: 0.006 + rand() * 0.01,
          wobbleFreq: 0.8 + rand() * 1.2,
          phase: rand() * Math.PI * 2,
        }));

        // Pre-render a physically feathered 2D Gaussian volumetric light-beam sprite (zero hard edges)
        const beamSprite = document.createElement('canvas');
        beamSprite.width = 128;
        beamSprite.height = 256;
        const bCtx = beamSprite.getContext('2d');
        if (bCtx) {
          const img = bCtx.createImageData(128, 256);
          const data = img.data;
          for (let py = 0; py < 256; py++) {
            const v = py / 255;
            // Beer-Lambert underwater attenuation + gentle fade-in at top
            const vFalloff = Math.pow(1 - v, 1.55) * Math.min(1, v * 14);
            // Optical absorption: aqua-white near surface -> turquoise mid -> deep sapphire tail
            const cr = lerp(214, 16, Math.min(1, v * 1.25));
            const cg = lerp(246, 126, Math.min(1, v * 1.1));
            const cb = lerp(255, 232, v * 0.85);
            for (let px = 0; px < 128; px++) {
              const u = px / 127;
              const dist = (u - 0.5) * 2; // -1..1
              const gauss = Math.exp(-dist * dist * 4.4) * Math.sin(u * Math.PI);
              const alpha = Math.max(0, Math.min(1, gauss * vFalloff));
              const idx = (py * 128 + px) * 4;
              data[idx] = cr;
              data[idx + 1] = cg;
              data[idx + 2] = cb;
              data[idx + 3] = Math.round(alpha * 255);
            }
          }
          bCtx.putImageData(img, 0, 0);
        }

        // Multi-scale converging underwater light shafts (broad scatter + medium beams + fine caustic filaments)
        const rays = Array.from({ length: 24 }, (_, i) => {
          const tier = i < 4 ? 'broad' : i < 13 ? 'mid' : 'fine';
          const spread = (rand() - 0.5) * 1.08; // angle spread from Snell's window
          return {
            angle: spread,
            width: tier === 'broad' ? 0.28 + rand() * 0.16 : tier === 'mid' ? 0.085 + rand() * 0.08 : 0.024 + rand() * 0.036,
            length: tier === 'broad' ? 1.12 + rand() * 0.25 : tier === 'mid' ? 0.92 + rand() * 0.34 : 0.72 + rand() * 0.38,
            baseAlpha: tier === 'broad' ? 0.14 : tier === 'mid' ? 0.19 : 0.24,
            phase: rand() * Math.PI * 2,
            phase2: rand() * Math.PI * 2,
            speed: tier === 'fine' ? 0.42 + rand() * 0.45 : 0.18 + rand() * 0.24,
            swayAmp: tier === 'fine' ? 0.042 : 0.026,
          };
        });

        const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
          `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;

        let dsLastT = performance.now();
        let dsTime = 0;

        const drawDeepSea = (now: number) => {
          const dt = Math.min(0.05, (now - dsLastT) / 1000);
          dsLastT = now;

          if (
            depthState.toMid > 0.005 &&
            !document.hidden &&
            document.documentElement.dataset.demoModalOpen !== '1'
          ) {
            if (!reducedMotion) dsTime += dt;
            const d = depthState.depth;
            const scrollY = depthState.y;

            // 1. Progressive abyssal ocean depth gradient (Twilight -> Bathyal -> Abyss)
            const topCol = mixRgb([7, 42, 82], [1, 10, 24], smoothstep(0.05, 0.92, d));
            const midCol = mixRgb([4, 24, 54], [1, 6, 16], smoothstep(0.05, 0.92, d));
            const botCol = mixRgb([2, 12, 30], [0, 2, 7], smoothstep(0.05, 0.92, d));

            const bgGrad = ctx.createLinearGradient(0, 0, 0, dsH);
            bgGrad.addColorStop(0, topCol);
            bgGrad.addColorStop(0.52, midCol);
            bgGrad.addColorStop(1, botCol);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, dsW, dsH);

            // Subtle abyssal cyan luminescence in the mid-deep water
            const abyssGlow = ctx.createRadialGradient(
              dsW * (0.5 + pointer.tx * 0.06),
              dsH * (0.28 + d * 0.25),
              dsW * 0.05,
              dsW * 0.5,
              dsH * 0.45,
              Math.max(dsW, dsH) * 0.72
            );
            const glowAlpha = lerp(0.16, 0.07, d);
            abyssGlow.addColorStop(0, `rgba(14, 165, 233, ${glowAlpha.toFixed(3)})`);
            abyssGlow.addColorStop(0.55, `rgba(3, 52, 110, ${(glowAlpha * 0.45).toFixed(3)})`);
            abyssGlow.addColorStop(1, 'rgba(0, 4, 12, 0)');
            ctx.fillStyle = abyssGlow;
            ctx.fillRect(0, 0, dsW, dsH);

            // 2. Realistic converging volumetric sunbeams & shimmering surface caustics
            const rayVisibility = Math.max(0, 1 - smoothstep(0.04, 0.86, d));
            if (rayVisibility > 0.01) {
              ctx.save();
              ctx.globalCompositeOperation = 'screen';

              // Shimmering Snell's-window water surface glow overhead
              const originX = dsW * (0.52 + Math.sin(dsTime * 0.18) * 0.035 + pointer.tx * 0.03);
              const originY = -dsH * (0.24 + d * 0.14);

              const surfGlow = ctx.createRadialGradient(
                originX,
                -dsH * 0.04,
                dsW * 0.02,
                originX,
                dsH * 0.05,
                dsW * 0.62
              );
              const surfA = 0.26 * rayVisibility;
              surfGlow.addColorStop(0, `rgba(186, 238, 255, ${surfA.toFixed(3)})`);
              surfGlow.addColorStop(0.35, `rgba(56, 189, 248, ${(surfA * 0.52).toFixed(3)})`);
              surfGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
              ctx.fillStyle = surfGlow;
              ctx.fillRect(0, 0, dsW, dsH * 0.65);

              // Layered Gaussian-feathered volumetric light shafts
              const diag = Math.hypot(dsW, dsH);
              for (let i = 0; i < rays.length; i++) {
                const ray = rays[i];
                const wave1 = Math.sin(dsTime * ray.speed + ray.phase);
                const wave2 = Math.sin(dsTime * (ray.speed * 1.63) + ray.phase2);
                const shimmer = Math.max(0, 0.48 + 0.34 * wave1 + 0.24 * wave2);
                const alpha = ray.baseAlpha * rayVisibility * shimmer;
                if (alpha < 0.004) continue;

                const ang = ray.angle + wave1 * ray.swayAmp + wave2 * (ray.swayAmp * 0.45);
                const beamW = ray.width * dsW * (0.92 + 0.16 * wave2);
                const beamH = diag * ray.length * (0.72 + 0.28 * rayVisibility);

                ctx.save();
                ctx.translate(originX, originY);
                ctx.rotate(ang);
                ctx.globalAlpha = alpha;
                ctx.drawImage(beamSprite, -beamW * 0.5, 0, beamW, beamH);
                ctx.restore();
              }

              ctx.restore();
            }

            // 3. Marine snow & bioluminescent deep-sea plankton (parallax upward on scroll)
            const wrap = (v: number, span: number) => ((v % span) + span) % span;
            for (let i = 0; i < motes.length; i++) {
              const m = motes[i];
              const px = wrap(
                (m.x + dsTime * m.driftX + Math.sin(dsTime * 0.4 + m.phase) * 0.012) * dsW - pointer.tx * m.z * 16,
                dsW
              );
              const py = wrap(
                (m.y + dsTime * m.driftY) * dsH - scrollY * m.z * 0.34,
                dsH
              );

              if (m.isBio) {
                const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(dsTime * m.pulseSpeed + m.phase));
                const bioStrength = (0.35 + 0.65 * smoothstep(0.1, 0.85, d)) * twinkle;
                const glowR = m.r * (3.2 + d * 1.6);

                ctx.globalAlpha = bioStrength;
                ctx.drawImage(bioSprites[m.hueIdx], px - glowR, py - glowR, glowR * 2, glowR * 2);
                ctx.globalAlpha = 1;
              } else {
                const snowAlpha = (0.12 + 0.24 * m.z) * (0.85 - 0.25 * d);
                ctx.fillStyle = `rgba(186, 230, 253, ${snowAlpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(px, py, m.r, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // 4. Delicate rising micro-bubbles
            for (let i = 0; i < bubbles.length; i++) {
              const b = bubbles[i];
              const bx = wrap(
                (b.x + Math.sin(dsTime * b.wobbleFreq + b.phase) * b.wobbleAmp) * dsW,
                dsW
              );
              const by = wrap(
                (b.y - dsTime * b.riseSpeed) * dsH - scrollY * b.z * 0.42,
                dsH
              );
              const bAlpha = (0.14 + 0.16 * b.z) * (1 - d * 0.35);

              ctx.strokeStyle = `rgba(186, 230, 253, ${bAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.arc(bx, by, b.r, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = `rgba(240, 249, 255, ${(bAlpha * 1.35).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(bx - b.r * 0.32, by - b.r * 0.32, Math.max(0.5, b.r * 0.24), 0, Math.PI * 2);
              ctx.fill();
            }

            // 5. Deep-sea outer vignette (intensifies gently with depth)
            const vig = ctx.createRadialGradient(
              dsW * 0.5,
              dsH * 0.5,
              Math.min(dsW, dsH) * 0.28,
              dsW * 0.5,
              dsH * 0.5,
              Math.max(dsW, dsH) * 0.78
            );
            vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
            vig.addColorStop(1, `rgba(0, 3, 10, ${(0.22 + 0.46 * d).toFixed(3)})`);
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, dsW, dsH);
          }

          if (!reducedMotion) {
            deepSeaRaf = requestAnimationFrame(drawDeepSea);
          }
        };

        deepSeaRaf = requestAnimationFrame(drawDeepSea);
        const onReducedDeepSeaScroll = () => {
          if (reducedMotion) drawDeepSea(performance.now());
        };
        window.addEventListener('scroll', onReducedDeepSeaScroll, { passive: true });

        deepSeaCleanup = () => {
          cancelAnimationFrame(deepSeaRaf);
          window.removeEventListener('resize', resizeDeepSea);
          window.removeEventListener('scroll', onReducedDeepSeaScroll);
        };
      }
    }

    /* Layer 4: Three.js 3D Crystal-Glass Koi GLB (§11) */
    let threeRaf = 0;
    let threeCleanup: (() => void) | null = null;
    let disposed = false;
    const koiCanvas = koiCanvasRef.current;

    if (koiCanvas) {
      const renderer = new THREE.WebGLRenderer({
        canvas: koiCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.15 : 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.98;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      // Crystal-blue studio lighting
      const hemi = new THREE.HemisphereLight(0xbbeeff, 0x0a2548, 0.8);
      scene.add(hemi);
      const key = new THREE.DirectionalLight(0xe0f7ff, 1.7);
      key.position.set(3, 5, 6);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x38bdf8, 2.9);
      rim.position.set(-5, -1, -4);
      scene.add(rim);

      const camera = new THREE.PerspectiveCamera(
        30,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100
      );
      camera.position.set(0, 0, 10);

      const rig = new THREE.Group();
      const body = new THREE.Group();
      rig.add(body);
      scene.add(rig);

      const uSwimTime = { value: 0 };
      const uSwimAmp = { value: 0.075 };
      const disposables: Array<{ dispose: () => void }> = [];

      const loader = new GLTFLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(
        KOI_GLB,
        (gltf) => {
          if (disposed) return;

          gltf.scene.updateMatrixWorld(true);
          const meshes: THREE.Mesh[] = [];
          gltf.scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              meshes.push(obj as THREE.Mesh);
            }
          });

          if (!meshes.length) return;

          // Bake world transform into each mesh geometry & compute combined bounding box
          const box = new THREE.Box3();
          meshes.forEach((m) => {
            m.geometry = m.geometry.clone();
            m.geometry.applyMatrix4(m.matrixWorld);
            m.geometry.computeBoundingBox();
            if (m.geometry.boundingBox) box.union(m.geometry.boundingBox);
          });

          const size = new THREE.Vector3();
          box.getSize(size);
          const normMat = new THREE.Matrix4();

          // Longest axis becomes X, then rotate 180° about Y so nose points +X
          if (size.z >= size.x && size.z >= size.y) {
            normMat.makeRotationY(Math.PI / 2);
          } else if (size.y >= size.x && size.y >= size.z) {
            normMat.makeRotationZ(-Math.PI / 2);
          }
          const flipY = new THREE.Matrix4().makeRotationY(Math.PI);
          normMat.premultiply(flipY);

          const alignedBox = new THREE.Box3();
          meshes.forEach((m) => {
            m.geometry.applyMatrix4(normMat);
            m.geometry.computeBoundingBox();
            if (m.geometry.boundingBox) alignedBox.union(m.geometry.boundingBox);
          });

          const alignedSize = new THREE.Vector3();
          const alignedCenter = new THREE.Vector3();
          alignedBox.getSize(alignedSize);
          alignedBox.getCenter(alignedCenter);
          const maxLen = Math.max(alignedSize.x, alignedSize.y, alignedSize.z, 1e-4);
          const scale = 1 / maxLen;

          meshes.forEach((m) => {
            m.geometry.translate(-alignedCenter.x, -alignedCenter.y, -alignedCenter.z);
            m.geometry.scale(scale, scale, scale);
            m.geometry.computeVertexNormals();
            disposables.push(m.geometry);

            const origMat = Array.isArray(m.material) ? m.material[0] : m.material;
            const baseMap = (origMat as THREE.MeshStandardMaterial | undefined)?.map || null;

            // Crystal-blue glass MeshPhysicalMaterial with luminance-based pure-blue texture remapping
            const koiMat = new THREE.MeshPhysicalMaterial({
              color: baseMap ? 0xffffff : 0x0284c7,
              map: baseMap,
              emissiveMap: baseMap,
              roughness: 0.13,
              metalness: 0.18,
              clearcoat: 1,
              clearcoatRoughness: 0.05,
              iridescence: 0.38,
              iridescenceIOR: 1.33,
              iridescenceThicknessRange: [180, 300],
              emissive: 0x0284c7,
              emissiveIntensity: 0.52,
              sheen: 0.35,
              sheenColor: new THREE.Color(0x38bdf8),
              transparent: true,
              opacity: 0.95,
              envMapIntensity: 0.78,
              side: THREE.DoubleSide,
            });

            // Exact §11 swim wave deformation in vertex shader + deep crystal-blue palette remap in fragment shader
            koiMat.onBeforeCompile = (shader) => {
              shader.uniforms.uSwimTime = uSwimTime;
              shader.uniforms.uSwimAmp = uSwimAmp;
              shader.vertexShader =
                'uniform float uSwimTime;\nuniform float uSwimAmp;\n' +
                shader.vertexShader.replace(
                  '#include <begin_vertex>',
                  `#include <begin_vertex>
                   float tail = clamp((0.32 - transformed.x) / 0.82, 0.0, 1.0);
                   transformed.z += sin(transformed.x * 5.2 - uSwimTime * 6.5) * uSwimAmp * (0.15 + 1.6 * tail * tail);
                   transformed.y += cos(transformed.x * 2.6 - uSwimTime * 3.25) * uSwimAmp * 0.12 * tail;`
                );
              shader.fragmentShader = shader.fragmentShader
                .replace(
                  '#include <map_fragment>',
                  `#include <map_fragment>
                   float koiLum = clamp(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
                   vec3 koiDeep = vec3(0.005, 0.08, 0.36);
                   vec3 koiMid  = vec3(0.02, 0.32, 0.84);
                   vec3 koiIce  = vec3(0.42, 0.78, 1.0);
                   vec3 koiBlue = mix(koiDeep, koiMid, smoothstep(0.05, 0.62, koiLum));
                   koiBlue = mix(koiBlue, koiIce, smoothstep(0.60, 0.98, koiLum));
                   diffuseColor.rgb = koiBlue;`
                )
                .replace(
                  '#include <emissivemap_fragment>',
                  `#include <emissivemap_fragment>
                   float emLum = clamp(dot(totalEmissiveRadiance, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
                   totalEmissiveRadiance = mix(vec3(0.01, 0.12, 0.48), vec3(0.08, 0.48, 0.96), smoothstep(0.05, 0.88, emLum)) * 0.58;`
                );
            };

            disposables.push(koiMat);
            const cleanMesh = new THREE.Mesh(m.geometry, koiMat);
            body.add(cleanMesh);
          });
        },
        undefined,
        (err) => {
          console.error('Failed to load crystal koi model:', err);
        }
      );

      const fh = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * 10;
      let fw = fh * (window.innerWidth / Math.max(1, window.innerHeight));

      const resizeThree = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        fw = fh * camera.aspect;
      };
      resizeThree();
      window.addEventListener('resize', resizeThree);

      const getPoseTargets = () => {
        const h = window.innerHeight || 900;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
        return POSES.map((p) => {
          if (p.id === 'hero') return 0;
          const el = document.getElementById(p.id);
          if (!el) return maxScroll;
          const rect = el.getBoundingClientRect();
          const top = rect.top + window.scrollY;
          if (p.id === 'dash') return top + rect.height * 0.5 - 0.5 * h;
          if (p.id === 'end') return Math.min(top, maxScroll);
          return top + p.offsetFactor * h;
        });
      };

      let curPose = {
        x: POSES[0].x,
        y: POSES[0].y,
        s: POSES[0].s,
        yaw: POSES[0].yaw,
        pitch: POSES[0].pitch,
        roll: POSES[0].roll,
      };
      let lastY = window.scrollY;
      let vel = 0;
      let lastT = performance.now();
      let elapsed = 0;

      const samplePose = (y: number) => {
        if (modeRef.current === 'subpage') {
          const h = window.innerHeight || 900;
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
          const p = Math.max(0, Math.min(1, y / maxScroll));
          const isMob = window.innerWidth <= 820;
          const seg = p < 0.5 ? [SUB_POSES[0], SUB_POSES[1], easeInOutCubic(p * 2)] : [SUB_POSES[1], SUB_POSES[2], easeInOutCubic((p - 0.5) * 2)];
          const a = seg[0] as typeof SUB_POSES[0];
          const b = seg[1] as typeof SUB_POSES[0];
          const t = seg[2] as number;
          return {
            x: lerp(a.x, b.x, t) * (isMob ? 0.65 : 1),
            y: lerp(a.y, b.y, t),
            s: lerp(a.s, b.s, t) * (isMob ? 0.72 : 1),
            yaw: lerp(a.yaw, b.yaw, t),
            pitch: lerp(a.pitch, b.pitch, t),
            roll: lerp(a.roll, b.roll, t),
          };
        }

        const stops = getPoseTargets();
        const isMob = window.innerWidth <= 820;
        const pick = (p: Pose) => ({
          x: isMob ? p.mx : p.x,
          y: isMob ? p.my : p.y,
          s: isMob ? p.ms : p.s,
          yaw: p.yaw,
          pitch: p.pitch,
          roll: p.roll,
        });

        if (y <= stops[0]) return pick(POSES[0]);
        const lastIdx = POSES.length - 1;
        if (y >= stops[lastIdx]) return pick(POSES[lastIdx]);

        for (let i = 0; i < lastIdx; i++) {
          if (y >= stops[i] && y <= stops[i + 1]) {
            const span = Math.max(1, stops[i + 1] - stops[i]);
            const t = easeInOutCubic((y - stops[i]) / span);
            const a = pick(POSES[i]);
            const b = pick(POSES[i + 1]);
            return {
              x: lerp(a.x, b.x, t),
              y: lerp(a.y, b.y, t),
              s: lerp(a.s, b.s, t),
              yaw: lerp(a.yaw, b.yaw, t),
              pitch: lerp(a.pitch, b.pitch, t),
              roll: lerp(a.roll, b.roll, t),
            };
          }
        }
        return pick(POSES[lastIdx]);
      };

      const renderFrame = (now: number) => {
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;

        // Yield GPU completely when tab is hidden or fullscreen demo modal is active
        if (document.hidden || document.documentElement.dataset.demoModalOpen === '1') {
          if (!reducedMotion) threeRaf = requestAnimationFrame(renderFrame);
          return;
        }

        elapsed += dt;

        const y = window.scrollY;
        const instantVel = dt > 0 ? (y - lastY) / dt : 0;
        lastY = y;
        vel += (instantVel - vel) * 0.1;
        const speedUp = Math.min(Math.abs(vel) / 1800, 1.4);

        if (!reducedMotion) {
          uSwimTime.value += dt * (1 + speedUp);
          uSwimAmp.value = 0.07 + 0.03 * speedUp;
        }

        const target = samplePose(y);
        const k = reducedMotion ? 1 : 1 - Math.exp(-3.2 * dt);
        curPose.x += (target.x - curPose.x) * k;
        curPose.y += (target.y - curPose.y) * k;
        curPose.s += (target.s - curPose.s) * k;
        curPose.yaw += (target.yaw - curPose.yaw) * k;
        curPose.pitch += (target.pitch - curPose.pitch) * k;
        curPose.roll += (target.roll - curPose.roll) * k;

        const bob = reducedMotion ? 0 : Math.sin(0.9 * elapsed) * 0.018;
        rig.position.set(curPose.x * (fw / 2), (curPose.y + bob) * (fh / 2), 0);
        rig.rotation.set(
          curPose.roll + (reducedMotion ? 0 : Math.sin(0.7 * elapsed) * 0.04),
          curPose.yaw + (reducedMotion ? 0 : Math.sin(0.5 * elapsed) * 0.06),
          curPose.pitch
        );
        body.scale.setScalar(curPose.s * fh);

        const kCam = 1 - Math.exp(-dt / 0.1);
        camera.rotation.y += (-pointer.tx * 0.01745 - camera.rotation.y) * kCam;
        camera.rotation.x += (pointer.ty * 0.01745 - camera.rotation.x) * kCam;

        // Adapt koi lighting from sunlit surface to bioluminescent deep sea
        const d = depthState.depth;
        hemi.intensity = lerp(0.82, 0.44, d);
        key.intensity = lerp(1.75, 1.05, d);
        rim.intensity = lerp(2.8, 3.85, d);

        renderer.render(scene, camera);
        if (!reducedMotion) {
          threeRaf = requestAnimationFrame(renderFrame);
        }
      };

      threeRaf = requestAnimationFrame(renderFrame);
      const onReducedScroll = () => {
        if (reducedMotion) renderFrame(performance.now());
      };
      window.addEventListener('scroll', onReducedScroll, { passive: true });

      threeCleanup = () => {
        disposed = true;
        cancelAnimationFrame(threeRaf);
        window.removeEventListener('resize', resizeThree);
        window.removeEventListener('scroll', onReducedScroll);
        disposables.forEach((d) => d.dispose());
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    }

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', updateCrossfade);
      window.removeEventListener('resize', updateCrossfade);
      window.clearInterval(modeSyncInterval);
      const pc = pondCanvas as (HTMLCanvasElement & { _cleanup?: () => void }) | null;
      if (pc && pc._cleanup) pc._cleanup();
      if (deepSeaCleanup) deepSeaCleanup();
      if (threeCleanup) threeCleanup();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#040b18]"
      aria-hidden="true"
    >
      {/* Layer 1: Lotus Pond Day Plate + Video + WebGL Hover-Ripple Lens (shifted to pure crystal blue) */}
      <div
        ref={dayRef}
        className="absolute inset-0 bg-cover bg-center will-change-[opacity,transform]"
        style={{
          backgroundImage: `url("${DAY_PLATE}")`,
          filter: 'hue-rotate(-46deg) saturate(1.18) brightness(1.02)',
        }}
      >
        <video
          ref={videoRef}
          src={POND_VIDEO}
          muted
          loop
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-[1200ms]"
        />
        <canvas
          ref={pondCanvasRef}
          className="absolute inset-0 w-full h-full block opacity-0 transition-opacity duration-[1200ms]"
        />
        {/* Clean azure-blue atmospheric tint & legibility wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 25%, rgba(14,165,233,0.18) 0%, rgba(3,28,64,0.22) 60%, rgba(4,11,24,0.62) 100%)',
          }}
        />
      </div>

      {/* Layer 2: Deep-Sea Descent (Volumetric Sunbeams, Marine Snow, Bioluminescent Plankton, Bubbles) */}
      <div
        ref={midRef}
        className="absolute inset-0 opacity-0"
        style={{
          background: 'linear-gradient(180deg, #061830 0%, #030e20 55%, #01040b 100%)',
        }}
      >
        <canvas
          ref={deepSeaCanvasRef}
          className="absolute inset-0 w-full h-full block"
        />
      </div>

      {/* Layer 3: Lotus Pond Night Plate (CTA & Footer — Luminous Deep Blue) */}
      <div
        ref={nightRef}
        className="absolute inset-0 bg-cover bg-center opacity-0"
        style={{
          backgroundImage: `url("${NIGHT_PLATE}")`,
          filter: 'hue-rotate(-44deg) saturate(1.18) brightness(1.12)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,24,52,0.12) 0%, rgba(14,165,233,0.06) 35%, rgba(6,24,54,0.42) 68%, rgba(4,16,38,0.68) 100%)',
          }}
        />
      </div>

      {/* Layer 4: Three.js 3D Crystal-Glass Koi */}
      <canvas
        ref={koiCanvasRef}
        className={`absolute inset-0 w-full h-full block transition-opacity duration-700 ${
          mode === 'subpage' ? 'opacity-55' : 'opacity-100'
        }`}
      />
    </div>
  );
};

export default NectarScene;
