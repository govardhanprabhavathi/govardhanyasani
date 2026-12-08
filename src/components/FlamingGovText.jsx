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
    float t = uTime * 0.78;

    float cursorDist = length(p - cursorP);
    float hoverSpot = exp(-cursorDist * cursorDist * 4.2) * uHover;

    // Crisp flame-free GOV silhouette mask
    float textMask = texture2D(uTextTex, vUv).a;

    // Flowing organic grainy shimmer waves purely inside the GOV letterforms
    float n1 = noise(p * 3.8 + vec2(t * 0.52, -t * 0.44));
    float n2 = noise(p * 6.8 - vec2(t * 0.68, t * 0.36));
    float wave = 0.5 + 0.5 * sin(p.x * 4.2 - p.y * 3.1 + t * 1.25 + n1 * 3.4);
    float shimmerEnergy = 0.36 + 0.38 * wave + 0.26 * n2 + hoverSpot * 0.65;

    float energy = clamp(textMask * shimmerEnergy, 0.0, 1.0);

    // Exact grainy-blobs.js stipple dithering & sparkle shimmer pipeline
    float stipple = hash12(floor(gl_FragCoord.xy));
    float slowField = noise(p * 4.4 + vec2(t * 0.55, -t * 0.42));
    float sparklePhase = 0.5 + 0.5 * sin(uTime * 2.8 + slowField * 6.2831 + stipple * 6.2831);
    float shimmerLift = (sparklePhase - 0.46) * (0.15 + 0.08 * uHover) * smoothstep(0.08, 0.78, energy);
    float boosted = clamp(energy + shimmerLift, 0.0, 1.0);
    float dither = smoothstep(stipple - 0.16, stipple + 0.16, boosted * 1.08);
    float coreSmooth = smoothstep(0.70, 0.99, boosted);
    float lum = clamp(mix(dither * boosted * 1.15, boosted, 0.24 * coreSmooth), 0.0, 1.0);

    vec3 col = mix(uDeep, uMid, smoothstep(0.06, 0.46, lum));
    col = mix(col, uBright, smoothstep(0.46, 0.84, lum));
    col = mix(col, uCore, smoothstep(0.84, 0.99, clamp(lum * 0.78 + textMask * 0.22, 0.0, 1.0)));

    float alpha = clamp(smoothstep(0.02, 0.32, lum) * textMask * 0.98, 0.0, 1.0);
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

  // Monumental Unbounded 900 geometric display typography centered vertically
  const targetWidth = off.width * 0.74;
  let fontSize = Math.round(off.height * 0.66);
  ctx.font = `900 ${fontSize}px "Unbounded", "Inter", sans-serif`;
  const measured = ctx.measureText('GOV').width || 1;
  if (measured > targetWidth) {
    fontSize = Math.floor(fontSize * (targetWidth / measured));
  }

  ctx.font = `900 ${fontSize}px "Unbounded", "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('GOV', off.width * 0.5, off.height * 0.52);

  // Scan exact painted alpha islands for G, O, V so Dot stays strictly within letter bounds
  const imgData = ctx.getImageData(0, 0, off.width, off.height).data;
  const islands = [];
  let inRun = false;
  let runStart = 0;
  let runMinY = off.height;

  for (let x = 0; x < off.width; x++) {
    let colTop = -1;
    for (let y = 0; y < off.height; y++) {
      if (imgData[(y * off.width + x) * 4 + 3] > 64) {
        colTop = y;
        break;
      }
    }
    if (colTop >= 0) {
      if (!inRun) {
        inRun = true;
        runStart = x;
        runMinY = colTop;
      } else if (colTop < runMinY) {
        runMinY = colTop;
      }
    } else if (inRun) {
      if (x - runStart >= 6) {
        islands.push({
          cx: ((runStart + x - 1) * 0.5) / off.width,
          topY: runMinY / off.height,
        });
      }
      inRun = false;
    }
  }
  if (inRun && off.width - runStart >= 6) {
    islands.push({
      cx: ((runStart + off.width - 1) * 0.5) / off.width,
      topY: runMinY / off.height,
    });
  }

  if (islands.length >= 3) {
    off._govSpots = {
      gx: islands[0].cx,
      ox: islands[1].cx,
      vx: islands[2].cx,
      gTop: islands[0].topY,
      oTop: islands[1].topY,
      vTop: islands[2].topY,
    };
  } else {
    const gWidth = ctx.measureText('G').width;
    const goWidth = ctx.measureText('GO').width;
    const govMetrics = ctx.measureText('GOV');
    const totalWidth = govMetrics.width || 1;
    const startX = off.width * 0.5 - totalWidth * 0.5;
    const ascent = govMetrics.actualBoundingBoxAscent || fontSize * 0.37;
    const fallbackTop = Math.max(0.05, (off.height * 0.52 - ascent) / off.height);
    off._govSpots = {
      gx: (startX + gWidth * 0.5) / off.width,
      ox: (startX + (gWidth + goWidth) * 0.5) / off.width,
      vx: (startX + (goWidth + totalWidth) * 0.5) / off.width,
      gTop: fallbackTop,
      oTop: fallbackTop,
      vTop: fallbackTop,
    };
  }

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
      const cssH = Math.max(110, Math.round(rect.height));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      const maskCanvas = buildGovMaskCanvas(cssW * 1.5, cssH * 1.5);
      if (maskCanvas._govSpots) {
        canvas.dataset.govSpots = JSON.stringify(maskCanvas._govSpots);
      }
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
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto px-2 sm:px-6 flex justify-center">
      <canvas
        id="gov-wordmark-canvas"
        ref={canvasRef}
        aria-label="GOV — Grainy Electric Blue & White Shimmer Typography"
        className="w-full h-[105px] sm:h-[145px] md:h-[175px] lg:h-[195px] block"
      />
    </div>
  );
}
