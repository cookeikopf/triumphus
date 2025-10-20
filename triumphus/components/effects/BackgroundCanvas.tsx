'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function BackgroundCanvas() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (!ref.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 4000);
    camera.position.set(0, 260, 900);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    ref.current.appendChild(renderer.domElement);

    // Dotted grid
    const SEPARATION = 110, AMOUNTX = 80, AMOUNTY = 60;
    const positions: number[] = [], colors: number[] = [];
    for (let ix = 0; ix < AMOUNTX; ix++) {
      for (let iy = 0; iy < AMOUNTY; iy++) {
        positions.push(ix * SEPARATION - (AMOUNTX * SEPARATION) / 2, 0, iy * SEPARATION - (AMOUNTY * SEPARATION) / 2);
        const c = 180;
        colors.push(c, c, c);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({ size: 4, vertexColors: true, opacity: .8, transparent: true });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Subtle fog for depth
    scene.fog = new THREE.Fog(0x0A0B0D, 1200, 3000);

    let t = 0, raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const pos = geometry.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      let i = 0;
      for (let ix = 0; ix < AMOUNTX; ix++) {
        for (let iy = 0; iy < AMOUNTY; iy++) {
          const idx = i * 3;
          arr[idx + 1] = Math.sin((ix + t) * 0.25) * 14 + Math.sin((iy + t) * 0.35) * 18;
          i++;
        }
      }
      pos.needsUpdate = true;
      renderer.render(scene, camera);
      t += 0.08;
    };
    animate();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (ref.current) {
        ref.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div aria-hidden ref={ref} className="pointer-events-none fixed inset-0 -z-10" />;
}
