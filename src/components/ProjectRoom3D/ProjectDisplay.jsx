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

  return new THREE.ShapeGeometry(shape, segments);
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

  // Load custom card texture
  const texture = useTexture(project.image);
  useMemo(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = 16;
      texture.needsUpdate = true;
    }
  }, [texture]);

  const cardWidth = 12.8;
  const cardHeight = 7.2;
  const cardRadius = 0.36;

  // Exact rounded front face geometry with perfect 0..1 UV mapping
  const frontGeo = useMemo(() => {
    return createRoundedRectGeometry(cardWidth, cardHeight, cardRadius, 32);
  }, [cardWidth, cardHeight, cardRadius]);

  // Layout tech stack pills cleanly across 1 or 2 rows
  const contentStartX = 0.55;
  const contentWidth = 5.25;

  // Dynamic title size based on character count so long titles like "VOYAGER AIRLINES" never overflow
  const titleFontSize = useMemo(() => {
    const len = (project.name || "").length;
    if (len >= 15) return 0.54;
    if (len >= 12) return 0.62;
    if (len >= 10) return 0.70;
    return 0.76;
  }, [project.name]);

  const pillRows = useMemo(() => {
    const rows = [];
    let currentRow = [];
    let currentX = contentStartX;
    const maxRowWidth = contentStartX + contentWidth;

    (project.tech || []).forEach((t) => {
      // Dynamic pill width based on text length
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

  // Smooth hover physics for button
  useFrame((state, delta) => {
    if (btnGroupRef.current) {
      const targetScale = btnHovered ? 1.025 : 1.0;
      btnScaleRef.current = THREE.MathUtils.damp(btnScaleRef.current, targetScale, 10, delta);
      btnGroupRef.current.scale.set(btnScaleRef.current, btnScaleRef.current, 1);
    }
  });

  const btnWidth = contentWidth;
  const btnHeight = 0.74;
  const btnCenterX = contentStartX + btnWidth / 2;
  const btnCenterY = -2.05;

  const btnGeo = useMemo(() => {
    return createRoundedRectPlane(btnWidth, btnHeight, 0.12, 16);
  }, [btnWidth, btnHeight]);

  return (
    <group 
      ref={groupRef} 
      position={position} 
      rotation={rotation} 
      scale={isMobile ? 0.64 : 1}
    >
      {/* ========================================================================= */}
      {/* 1. SOLID 3D BACKPLATE                                                     */}
      {/* ========================================================================= */}
      <RoundedBox 
        args={[cardWidth, cardHeight, 0.10]} 
        radius={cardRadius} 
        smoothness={16}
        position={[0, 0, -0.05]}
      >
        <meshStandardMaterial 
          color="#0a0a0e" 
          roughness={0.5} 
          metalness={0.1}
        />
      </RoundedBox>

      {/* ========================================================================= */}
      {/* 2. FRONT FACE WITH 100% UNWRAPPED DESKPROJECT ARTWORK TEXTURE             */}
      {/* ========================================================================= */}
      <mesh 
        geometry={frontGeo} 
        position={[0, 0, 0.002]}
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
      {/* 3. RIGHT-SIDE CONTENT OVERLAY: CRISP VECTOR TYPOGRAPHY & SKILL TILES      */}
      {/* ========================================================================= */}
      <group position={[0, 0, 0.015]}>
        
        {/* Category / Subtitle */}
        <Text
          position={[contentStartX, 2.05, 0.005]}
          fontSize={0.165}
          color="#71717A"
          anchorX="left"
          anchorY="middle"
          letterSpacing={0.06}
          font={FONT_SEMIBOLD}
          sdfGlyphSize={64}
          outlineWidth={0}
          material-toneMapped={false}
        >
          {project.category.toUpperCase()}
        </Text>

        {/* Project Name (Crisp Deep Black with Dynamic Fit) */}
        <Text
          position={[contentStartX, 1.44, 0.005]}
          fontSize={titleFontSize}
          color="#000000"
          anchorX="left"
          anchorY="middle"
          letterSpacing={-0.035}
          font={FONT_BLACK}
          sdfGlyphSize={64}
          outlineWidth={0}
          material-toneMapped={false}
        >
          {project.name.toUpperCase()}
        </Text>

        {/* Project Description (Readable & Balanced) */}
        <Text
          position={[contentStartX, 0.66, 0.005]}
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
        >
          {project.desc}
        </Text>

        {/* Skills / Tech Stack Tiles (Clean 2D Flat Rounded Pills - NO double lines) */}
        {pillRows.map((row, rIdx) => {
          const rowY = pillRows.length === 1 ? -0.88 : -0.68 - rIdx * 0.46;
          return (
            <group key={rIdx} position={[0, rowY, 0.005]}>
              {row.map((pill, pIdx) => (
                <group key={pIdx} position={[pill.centerX, 0, 0]}>
                  {/* Flat Clean Pill Background */}
                  <mesh geometry={pill.geo} position={[0, 0, 0]}>
                    <meshBasicMaterial color="#EDF0F4" toneMapped={false} />
                  </mesh>
                  {/* Pill Text */}
                  <Text
                    position={[0, 0, 0.005]}
                    fontSize={0.125}
                    color="#1E293B"
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0.035}
                    font={FONT_BOLD}
                    sdfGlyphSize={64}
                    outlineWidth={0}
                    material-toneMapped={false}
                  >
                    {pill.text.toUpperCase()}
                  </Text>
                </group>
              ))}
            </group>
          );
        })}

        {/* Action Button (Clean 2D Flat Rounded Action Button - NO double lines) */}
        <group 
          ref={btnGroupRef}
          position={[btnCenterX, btnCenterY, 0.01]}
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
          {/* Main Flat Button Body */}
          <mesh geometry={btnGeo} position={[0, 0, 0]}>
            <meshBasicMaterial 
              color={btnHovered ? "#18181B" : "#000000"} 
              toneMapped={false} 
            />
          </mesh>

          {/* Button Text */}
          <Text
            position={[0, 0, 0.005]}
            fontSize={0.25}
            color="#FFFFFF"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.065}
            font={FONT_BOLD}
            sdfGlyphSize={64}
            outlineWidth={0}
            material-toneMapped={false}
          >
            {project.buttonLabel.toUpperCase()}
          </Text>
        </group>

      </group>

    </group>
  );
}
