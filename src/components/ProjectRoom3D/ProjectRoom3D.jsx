import React, { useRef, useState, useEffect, Suspense, memo } from 'react';
import { Canvas } from '@react-three/fiber';
import { useScroll, useSpring, motion } from 'framer-motion';
import RoomScene from './RoomScene';

// Isolated HUD component to prevent re-rendering the parent ProjectRoom3D and Canvas tree on scroll
const ProjectHUD = memo(function ProjectHUD({ smoothProgress }) {
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);

  const projects = [
    { num: "01", name: "FisherBowl" },
    { num: "02", name: "Pixcross" },
    { num: "03", name: "AirMouse 2.0" },
    { num: "04", name: "PixInspect" },
    { num: "05", name: "VisionGlobe" },
    { num: "06", name: "Voyager Android App" },
  ];

  useEffect(() => {
    return smoothProgress.on('change', (latest) => {
      const idx = Math.min(5, Math.max(0, Math.floor(latest * 6)));
      setActiveProjectIndex((prev) => (prev === idx ? prev : idx));
    });
  }, [smoothProgress]);

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-end p-4 sm:p-8 md:p-12 text-white font-inter">
      <div className="flex items-end justify-between w-full">
        <div>
          <p 
            className="text-[10px] font-medium tracking-tight text-white/50"
            style={{ letterSpacing: '-0.015em' }}
          >
            Current Project
          </p>
          <p 
            className="text-sm sm:text-base font-bold tracking-tight text-white"
            style={{ letterSpacing: '-0.025em' }}
          >
            {projects[activeProjectIndex].name}
          </p>
        </div>
        {/* Minimalist Progress Line */}
        <div className="w-24 sm:w-48 h-[1.5px] bg-white/20 relative overflow-hidden rounded-full">
          <motion.div 
            className="h-full bg-white origin-left"
            style={{ scaleX: smoothProgress }}
          />
        </div>
      </div>
    </div>
  );
});

export default function ProjectRoom3D() {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const updateMatch = () => setIsMobile(mq.matches);
    updateMatch();
    mq.addEventListener('change', updateMatch);
    return () => mq.removeEventListener('change', updateMatch);
  }, []);

  // Performance: Pause WebGL canvas rendering when off-screen
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '200px 0px 200px 0px' }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Track scroll progress through the 650vh container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Fast, lightweight spring smoothing for buttery scroll
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 55,
    damping: 20,
    mass: 0.5,
    restDelta: 0.001
  });

  return (
    <section ref={containerRef} id="3d-room" className={`relative w-full ${isMobile ? 'h-[500vh]' : 'h-[650vh]'} bg-black`}>
      {/* Sticky Fullscreen 3D Viewport */}
      <div className="sticky top-0 w-full h-screen overflow-hidden bg-black select-none">
        
        {/* Isolated HUD */}
        <ProjectHUD smoothProgress={smoothProgress} />

        {/* 3D WebGL Canvas (Pauses automatically when off-screen to save 100% GPU/CPU) */}
        <Canvas
          frameloop={isInView ? 'always' : 'never'}
          camera={{ 
            position: [0, 0, 5], 
            fov: isMobile ? 56 : 45,
            near: 0.5,
            far: 180
          }}
          dpr={[1, 1.5]}
          gl={{ 
            antialias: true, 
            alpha: false, 
            powerPreference: "high-performance",
            stencil: false,
            depth: true
          }}
          style={{ width: '100%', height: '100%', background: '#000000' }}
        >
          <color attach="background" args={['#000000']} />
          <fog attach="fog" args={['#000000', isMobile ? 18 : 22, isMobile ? 58 : 70]} />
          
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 10, 5]} intensity={0.9} color="#FFFFFF" />
          <directionalLight position={[-5, -5, -5]} intensity={0.4} color="#FFFFFF" />

          <Suspense fallback={null}>
            <RoomScene scrollYProgress={smoothProgress} isMobile={isMobile} />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
}
