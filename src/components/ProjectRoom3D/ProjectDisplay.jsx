import React, { useRef, useState, useMemo } from 'react';
import { Text, RoundedBox, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const FONT_BLACK = "/fonts/Inter-900.ttf";
const FONT_EXTRABOLD = "/fonts/Inter-800.ttf";
const FONT_BOLD = "/fonts/Inter-700.ttf";
const FONT_SEMIBOLD = "/fonts/Inter-600.ttf";
const FONT_MEDIUM = "/fonts/Inter-500.ttf";
const FONT_REGULAR = "/fonts/Inter-400.ttf";

// Helper to create a rounded rectangle ShapeGeometry with normalized [0, 1] UVs
function createRoundedRectGeometry(width, height, radius, segments = 24) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const w = width;
  const h = height;
  const r = radius;

  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geom = new THREE.ShapeGeometry(shape, segments);
  const pos = geom.attributes.position;
  const uvs = [];
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const u = (px - x) / w;
    const v = (py - y) / h;
    uvs.push(u, v);
  }
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

// Helper to create a flat 2D rounded rectangle ShapeGeometry (zero 3D bevel/depth artifact)
function createRoundedRectPlane(w, h, r, segments = 16) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geom = new THREE.ShapeGeometry(shape, segments);
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

export default function ProjectDisplay({ 
  project, 
  position, 
  rotation = [0, 0, 0],
  isMobile = false
}) {
  const groupRef = useRef();
  const [cardHovered, setCardHovered] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);

  const btnScaleRef = useRef(1);
  const btnGroupRef = useRef();

  // Load custom desktop and mobile card textures
  const deskTexture = useTexture(project.deskImage || project.image);
  const mobTexture = useTexture(project.mobImage || project.image);
  const texture = isMobile ? mobTexture : deskTexture;

  useMemo(() => {
    [deskTexture, mobTexture].forEach(tex => {
      if (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.anisotropy = 16;
        tex.needsUpdate = true;
      }
    });
  }, [deskTexture, mobTexture]);

  // Card dimensions: Desktop is 16:9 (12.8 x 7.2), Mobile is 4:5 vertical (6.4 x 8.0)
  const cardWidth = isMobile ? 6.4 : 12.8;
  const cardHeight = isMobile ? 8.0 : 7.2;
  const cardRadius = isMobile ? 0.28 : 0.36;

  // Exact rounded front face geometry with perfect 0..1 UV mapping
  const frontGeo = useMemo(() => {
    return createRoundedRectGeometry(cardWidth, cardHeight, cardRadius, 32);
  }, [cardWidth, cardHeight, cardRadius]);

  // Desktop Content Layout (Right half of 16:9 card)
  const contentStartX = 0.55;
  const contentWidth = 5.25;

  // Dynamic title sizes
  const titleFontSize = useMemo(() => {
    const len = (project.name || "").length;
    if (isMobile) {
      if (len >= 15) return 0.48;
      if (len >= 12) return 0.56;
      if (len >= 10) return 0.62;
      return 0.70;
    }
    if (len >= 15) return 0.54;
    if (len >= 12) return 0.62;
    if (len >= 10) return 0.70;
    return 0.76;
  }, [project.name, isMobile]);

  // Desktop Pill Rows
  const pillRows = useMemo(() => {
    const rows = [];
    let currentRow = [];
    let currentX = contentStartX;
    const maxRowWidth = contentStartX + contentWidth;

    (project.tech || []).forEach((t) => {
      const pillWidth = Math.max(0.88, Math.min(1.65, t.length * 0.08 + 0.38));
      
      if (currentX + pillWidth > maxRowWidth && currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [];
        currentX = contentStartX;
      }

      const centerX = currentX + pillWidth / 2;
      currentRow.push({
        text: t,
        width: pillWidth,
        centerX: centerX,
        geo: createRoundedRectPlane(pillWidth, 0.34, 0.07, 12)
      });
      currentX += pillWidth + 0.14;
    });

    if (currentRow.length > 0) {
      rows.push(currentRow);
    }
    return rows;
  }, [project.tech, contentStartX, contentWidth]);

  // Mobile Pill Rows (Centered/Left-aligned across top section)
  const mobPillRows = useMemo(() => {
    const rows = [];
    let currentRow = [];
    const mobStartX = -2.50;
    const mobMaxWidth = 5.0;
    let currentX = mobStartX;

    (project.tech || []).forEach((t) => {
      const pillWidth = Math.max(0.82, Math.min(1.50, t.length * 0.072 + 0.32));
      
      if (currentX + pillWidth > mobStartX + mobMaxWidth && currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [];
        currentX = mobStartX;
      }

      const centerX = currentX + pillWidth / 2;
      currentRow.push({
        text: t,
        width: pillWidth,
        centerX: centerX,
        geo: createRoundedRectPlane(pillWidth, 0.30, 0.06, 12)
      });
      currentX += pillWidth + 0.12;
    });

    if (currentRow.length > 0) {
      rows.push(currentRow);
    }
    return rows;
  }, [project.tech]);

  // Smooth hover physics for button
  useFrame((state, delta) => {
    if (btnGroupRef.current) {
      const targetScale = btnHovered ? 1.025 : 1.0;
      btnScaleRef.current = THREE.MathUtils.damp(btnScaleRef.current, targetScale, 10, delta);
      btnGroupRef.current.scale.set(btnScaleRef.current, btnScaleRef.current, 1);
    }
  });

  // Desktop Button Specs
  const btnWidth = contentWidth;
  const btnHeight = 0.74;
  const btnCenterX = contentStartX + btnWidth / 2;
  const btnCenterY = -2.05;

  const btnGeo = useMemo(() => {
    return createRoundedRectPlane(btnWidth, btnHeight, 0.12, 16);
  }, [btnWidth, btnHeight]);

  // Mobile Button Specs
  const mobBtnWidth = 5.0;
  const mobBtnHeight = 0.68;
  const mobBtnGeo = useMemo(() => {
    return createRoundedRectPlane(mobBtnWidth, mobBtnHeight, 0.12, 16);
  }, [mobBtnWidth, mobBtnHeight]);

  return (
    <group 
      ref={groupRef} 
      position={position} 
      rotation={rotation} 
      scale={isMobile ? 0.72 : 1}
    >
      {/* ========================================================================= */}
      {/* 1. SOLID 3D BACKPLATE                                                     */}
      {/* ========================================================================= */}
      <RoundedBox 
        args={[cardWidth, cardHeight, 0.12]} 
        radius={cardRadius} 
        smoothness={16}
        position={[0, 0, -0.06]}
      >
        <meshStandardMaterial 
          color="#0a0a0e" 
          roughness={0.5} 
          metalness={0.1}
        />
      </RoundedBox>

      {/* ========================================================================= */}
      {/* 2. FRONT FACE WITH UNWRAPPED 16:9 OR 4:5 ARTWORK TEXTURE                  */}
      {/* ========================================================================= */}
      <mesh 
        geometry={frontGeo} 
        position={[0, 0, 0.005]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setCardHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setCardHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          window.open(project.link, '_blank');
        }}
      >
        <meshBasicMaterial 
          map={texture} 
          toneMapped={false}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* ========================================================================= */}
      {/* 3. CONTENT OVERLAYS: DESKTOP & MOBILE RESPECTIVE LAYOUTS                  */}
      {/* ========================================================================= */}
      {isMobile ? (
        /* ================= MOBILE 4:5 CARD OVERLAY LAYOUT ================= */
        <group position={[0, 0, 0.025]}>
          
          {/* Top Right Serial Number (01, 02, etc.) */}
          <Text
            position={[2.45, 3.42, 0.015]}
            fontSize={0.28}
            color="#000000"
            anchorX="right"
            anchorY="top"
            font={FONT_MEDIUM}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
            material-depthWrite={false}
          >
            {project.number}
          </Text>

          {/* Project Title */}
          <Text
            position={[-2.50, 2.30, 0.015]}
            fontSize={titleFontSize}
            color="#000000"
            anchorX="left"
            anchorY="middle"
            letterSpacing={-0.035}
            font={FONT_BLACK}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
            material-depthWrite={false}
          >
            {project.name.toUpperCase()}
          </Text>

          {/* Project Description */}
          <Text
            position={[-2.50, 1.70, 0.015]}
            fontSize={0.195}
            color="#18181B"
            anchorX="left"
            anchorY="top"
            maxWidth={5.0}
            lineHeight={1.38}
            font={FONT_REGULAR}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
            material-depthWrite={false}
          >
            {project.desc}
          </Text>

          {/* Skills / Tech Stack Pills */}
          {mobPillRows.map((row, rIdx) => {
            const rowY = mobPillRows.length === 1 ? 0.38 : 0.50 - rIdx * 0.40;
            return (
              <group key={rIdx} position={[0, rowY, 0.010]}>
                {row.map((pill, pIdx) => (
                  <group key={pIdx} position={[pill.centerX, 0, 0]}>
                    <mesh geometry={pill.geo} position={[0, 0, 0]}>
                      <meshBasicMaterial color="#EDF0F4" toneMapped={false} />
                    </mesh>
                    <Text
                      position={[0, 0, 0.012]}
                      fontSize={0.11}
                      color="#1E293B"
                      anchorX="center"
                      anchorY="middle"
                      letterSpacing={0.03}
                      font={FONT_BOLD}
                      sdfGlyphSize={64}
                      outlineWidth={0}
                      material-toneMapped={false}
                      material-depthWrite={false}
                    >
                      {pill.text.toUpperCase()}
                    </Text>
                  </group>
                ))}
              </group>
            );
          })}

          {/* Action Button */}
          <group 
            ref={btnGroupRef}
            position={[0, -0.45, 0.015]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setBtnHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setBtnHovered(false);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              window.open(project.link, '_blank');
            }}
          >
            <mesh geometry={mobBtnGeo} position={[0, 0, 0]}>
              <meshBasicMaterial 
                color={btnHovered ? "#18181B" : "#000000"} 
                toneMapped={false} 
              />
            </mesh>

            <Text
              position={[0, 0, 0.012]}
              fontSize={0.23}
              color="#FFFFFF"
              anchorX="center"
              anchorY="middle"
              letterSpacing={0.06}
              font={FONT_BOLD}
              sdfGlyphSize={64}
              outlineWidth={0}
              material-toneMapped={false}
              material-depthWrite={false}
            >
              {project.buttonLabel.toUpperCase()}
            </Text>
          </group>

        </group>
      ) : (
        /* ================= DESKTOP 16:9 CARD OVERLAY LAYOUT ================= */
        <group position={[0, 0, 0.025]}>
          
          {/* Category / Subtitle */}
          <Text
            position={[contentStartX, 2.05, 0.015]}
            fontSize={0.165}
            color="#71717A"
            anchorX="left"
            anchorY="middle"
            letterSpacing={0.06}
            font={FONT_SEMIBOLD}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
            material-depthWrite={false}
          >
            {project.category.toUpperCase()}
          </Text>

          {/* Project Name */}
          <Text
            position={[contentStartX, 1.44, 0.015]}
            fontSize={titleFontSize}
            color="#000000"
            anchorX="left"
            anchorY="middle"
            letterSpacing={-0.035}
            font={FONT_BLACK}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
            material-depthWrite={false}
          >
            {project.name.toUpperCase()}
          </Text>

          {/* Project Description */}
          <Text
            position={[contentStartX, 0.66, 0.015]}
            fontSize={0.21}
            color="#27272A"
            anchorX="left"
            anchorY="top"
            maxWidth={contentWidth}
            lineHeight={1.42}
            font={FONT_REGULAR}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
            material-depthWrite={false}
          >
            {project.desc}
          </Text>

          {/* Skills / Tech Stack Tiles */}
          {pillRows.map((row, rIdx) => {
            const rowY = pillRows.length === 1 ? -0.88 : -0.68 - rIdx * 0.46;
            return (
              <group key={rIdx} position={[0, rowY, 0.010]}>
                {row.map((pill, pIdx) => (
                  <group key={pIdx} position={[pill.centerX, 0, 0]}>
                    <mesh geometry={pill.geo} position={[0, 0, 0]}>
                      <meshBasicMaterial color="#EDF0F4" toneMapped={false} />
                    </mesh>
                    <Text
                      position={[0, 0, 0.012]}
                      fontSize={0.125}
                      color="#1E293B"
                      anchorX="center"
                      anchorY="middle"
                      letterSpacing={0.035}
                      font={FONT_BOLD}
                      sdfGlyphSize={64}
                      outlineWidth={0}
                      material-toneMapped={false}
                      material-depthWrite={false}
                    >
                      {pill.text.toUpperCase()}
                    </Text>
                  </group>
                ))}
              </group>
            );
          })}

          {/* Action Button */}
          <group 
            ref={btnGroupRef}
            position={[btnCenterX, btnCenterY, 0.015]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setBtnHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setBtnHovered(false);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              window.open(project.link, '_blank');
            }}
          >
            <mesh geometry={btnGeo} position={[0, 0, 0]}>
              <meshBasicMaterial 
                color={btnHovered ? "#18181B" : "#000000"} 
                toneMapped={false} 
              />
            </mesh>

            <Text
              position={[0, 0, 0.012]}
              fontSize={0.25}
              color="#FFFFFF"
              anchorX="center"
              anchorY="middle"
              letterSpacing={0.065}
              font={FONT_BOLD}
              sdfGlyphSize={64}
              outlineWidth={0}
              material-toneMapped={false}
              material-depthWrite={false}
            >
              {project.buttonLabel.toUpperCase()}
            </Text>
          </group>

        </group>
      )}

    </group>
  );
}
