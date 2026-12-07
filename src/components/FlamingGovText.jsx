import React, { useEffect, useRef } from 'react';

// Exact cyan palette & grainy shimmer pipeline from grainy-blobs.js
const CYAN_PALETTE = {
  deep: [0.04, 0.03, 0.24],
  mid: [0.02, 0.34, 0.96],
  bright: [0.0, 0.86, 1.0],
  core: [0.85, 0.98, 1.0],
};

const VERTEX_SHADER_SRC = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform sampler2D uTextTex;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uBright;
  uniform vec3 uCore;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float aspect = uResolution.x / max(1.0, uResolution.y);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 cursorP = (uPointer - 0.5) * vec2(aspect, 1.0);
    float t = uTime * 0.92;

    float cursorDist = length(p - cursorP);
    float hoverSpot = exp(-cursorDist * cursorDist * 4.5) * uHover;

    // Crisp base GOV silhouette + soft edge aura
    float baseText = texture2D(uTextTex, vUv).a;

    // Multi-frequency upward turbulent noise for uneven, continuously licking flames
    float n1 = noise(vec2(p.x * 5.2 + sin(t * 0.85 + p.y * 3.2) * 0.35, p.y * 4.2 - t * 2.35));
    float n2 = noise(vec2(p.x * 11.5 - t * 0.68, p.y * 8.6 - t * 3.75));
    float n3 = noise(vec2(p.x * 21.0 + t * 0.95, p.y * 13.5 - t * 5.1));
    float flameField = n1 * 0.52 + n2 * 0.32 + n3 * 0.16;

    // Sample lower rows upward so flame tongues erupt unevenly off G O V strokes
    float xWobble = (n2 - 0.5) * 0.038 + (n3 - 0.5) * 0.014;
    float riseHigh = 0.055 + 0.175 * pow(flameField, 1.28);
    float riseLow = 0.02 + 0.095 * flameField;

    float sampleHigh = texture2D(uTextTex, clamp(vec2(vUv.x + xWobble, vUv.y - riseHigh), 0.0, 1.0)).a;
    float sampleMid = texture2D(uTextTex, clamp(vec2(vUv.x - xWobble * 0.75, vUv.y - riseLow), 0.0, 1.0)).a;

    float flameTongue = smoothstep(0.24, 0.88, sampleHigh * (0.38 + 0.92 * flameField));
    float flameCrown = smoothstep(0.18, 0.80, sampleMid * (0.50 + 0.70 * n1));
    float outerFlame = max(flameTongue * 0.84, flameCrown * 0.90);

    // Uneven shimmering plasma intensity inside the GOV body itself
    float innerRipple = noise(vec2(p.x * 6.8 + t * 0.45, p.y * 5.5 - t * 1.95));
    float coreEnergy = baseText * (0.58 + 0.42 * smoothstep(0.20, 0.85, flameField * 0.65 + innerRipple * 0.35));

    float energy = clamp(max(coreEnergy, outerFlame * 0.92) + hoverSpot * 0.48 * max(baseText, outerFlame), 0.0, 1.0);

    // Exact grainy-blobs.js stipple dithering & sparkle shimmer pipeline
    float stipple = hash12(floor(gl_FragCoord.xy));
    float slowField = noise(p * 4.4 + vec2(t * 0.55, -t * 1.4));
    float sparklePhase = 0.5 + 0.5 * sin(uTime * 3.1 + slowField * 6.2831 + stipple * 6.2831);
    float shimmerLift = (sparklePhase - 0.46) * (0.16 + 0.08 * uHover) * smoothstep(0.08, 0.78, energy);
    float boosted = clamp(energy + shimmerLift, 0.0, 1.0);
    float dither = smoothstep(stipple - 0.16, stipple + 0.16, boosted * 1.08);
    float coreSmooth = smoothstep(0.70, 0.99, boosted);
    float lum = clamp(mix(dither * boosted * 1.15, boosted, 0.24 * coreSmooth), 0.0, 1.0);

    vec3 col = mix(uDeep, uMid, smoothstep(0.06, 0.46, lum));
    col = mix(col, uBright, smoothstep(0.46, 0.82, lum));
    col = mix(col, uCore, smoothstep(0.82, 0.99, clamp(lum * 0.76 + coreEnergy * 0.28, 0.0, 1.0)));

    // Crisp bottom/top edge guard inside canvas bounds
    float edgeGuard = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    float alpha = clamp(smoothstep(0.02, 0.34, lum) * 0.98 * edgeGuard, 0.0, 1.0);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function buildGovMaskCanvas(width, height) {
  const off = document.createElement('canvas');
  off.width = Math.max(256, Math.round(width));
  off.height = Math.max(128, Math.round(height));
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.clearRect(0, 0, off.width, off.height);

  // Size GOV generously while reserving top ~35% headroom for upward uneven flames
  const targetWidth = off.width * 0.84;
  let fontSize = Math.round(off.height * 0.66);
  ctx.font = `900 ${fontSize}px "Inter", "Open Sauce Sans", sans-serif`;
  const measured = ctx.measureText('GOV').width || 1;
  if (measured > targetWidth) {
    fontSize = Math.floor(fontSize * (targetWidth / measured));
  }

  ctx.font = `900 ${fontSize}px "Inter", "Open Sauce Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cx = off.width * 0.5;
  const cy = off.height * 0.62;

  ctx.save();
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = Math.max(8, Math.round(fontSize * 0.08));
  ctx.fillStyle = '#ffffff';
  ctx.fillText('GOV', cx, cy);
  ctx.shadowBlur = 0;
  ctx.fillText('GOV', cx, cy);
  ctx.restore();

  return off;
}

export default function FlamingGovText() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const textTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uTextTex = gl.getUniformLocation(program, 'uTextTex');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uHover = gl.getUniformLocation(program, 'uHover');
    const uDeep = gl.getUniformLocation(program, 'uDeep');
    const uMid = gl.getUniformLocation(program, 'uMid');
    const uBright = gl.getUniformLocation(program, 'uBright');
    const uCore = gl.getUniformLocation(program, 'uCore');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    let isVisible = true;
    const startTime = performance.now();
    let targetPtrX = 0.5;
    let targetPtrY = 0.5;
    let curPtrX = 0.5;
    let curPtrY = 0.5;
    let targetHover = 0;
    let curHover = 0;

    const syncTextureAndSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(240, Math.round(rect.width));
      const cssH = Math.max(120, Math.round(rect.height));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      const maskCanvas = buildGovMaskCanvas(cssW * 1.5, cssH * 1.5);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
    };

    const drawFrame = (now) => {
      if (gl.isContextLost()) return;
      curPtrX += (targetPtrX - curPtrX) * 0.085;
      curPtrY += (targetPtrY - curPtrY) * 0.085;
      curHover += (targetHover - curHover) * 0.085;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.uniform1i(uTextTex, 0);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, reducedMotion ? 1.8 : (now - startTime) * 0.001);
      gl.uniform2f(uPointer, curPtrX, curPtrY);
      gl.uniform1f(uHover, curHover);
      gl.uniform3fv(uDeep, CYAN_PALETTE.deep);
      gl.uniform3fv(uMid, CYAN_PALETTE.mid);
      gl.uniform3fv(uBright, CYAN_PALETTE.bright);
      gl.uniform3fv(uCore, CYAN_PALETTE.core);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now) => {
      drawFrame(now);
      if (isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Wait briefly for web fonts so GOV renders in Inter 900 cleanly
    syncTextureAndSize();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        syncTextureAndSize();
        drawFrame(performance.now());
      });
    }
    drawFrame(performance.now());
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      syncTextureAndSize();
      drawFrame(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          drawFrame(performance.now());
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '180px 0px', threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPtrX = (e.clientX - rect.left) / rect.width;
      targetPtrY = 1 - (e.clientY - rect.top) / rect.height;
      targetHover = 1;
    };
    const onPointerLeave = () => {
      targetHover = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      gl.deleteTexture(textTex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-5xl mx-auto px-2 sm:px-6 flex justify-center">
      <canvas
        ref={canvasRef}
        aria-label="GOV — Grainy Electric Blue & White Shimmer Flame"
        className="w-full h-[180px] sm:h-[250px] md:h-[310px] lg:h-[350px] block"
      />
    </div>
  );
}
