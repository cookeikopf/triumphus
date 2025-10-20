'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export function ShaderAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shaderLoaded, setShaderLoaded] = useState(false);
  const sceneRef = useRef<{
    camera: THREE.Camera | null;
    scene: THREE.Scene | null;
    renderer: THREE.WebGLRenderer | null;
    uniforms: any;
    animationId: number | null;
  }>({
    camera: null,
    scene: null,
    renderer: null,
    uniforms: null,
    animationId: null,
  });

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[ShaderAnimation] Component mounted');
    }

    if (!containerRef.current) {
      if (process.env.NODE_ENV === 'development') {
        console.log('[ShaderAnimation] Container not ready');
      }
      return;
    }

    if (process.env.NODE_ENV === 'development') {
      console.log('[ShaderAnimation] Initializing Three.js shader...');
    }
    initThreeJS();

    // Listen for theme changes
    const handleThemeChange = () => {
      if (sceneRef.current.uniforms) {
        const isDark = document.documentElement.classList.contains('dark');
        sceneRef.current.uniforms.isDark.value = isDark ? 1.0 : 0.0;
        if (process.env.NODE_ENV === 'development') {
          console.log('[ShaderAnimation] Theme changed to:', isDark ? 'dark' : 'light');
        }
      }
    };

    const observer = new MutationObserver(handleThemeChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[ShaderAnimation] Cleaning up');
      }
      observer.disconnect();
      if (sceneRef.current.animationId) {
        cancelAnimationFrame(sceneRef.current.animationId);
      }
      if (sceneRef.current.renderer) {
        sceneRef.current.renderer.dispose();
      }
    };
  }, []);

  const initThreeJS = () => {
    if (!containerRef.current) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[ShaderAnimation] Init failed: missing container');
      }
      return;
    }

    const container = containerRef.current;

    try {
      // Clear any existing content
      container.innerHTML = '';

      // Initialize camera
      const camera = new THREE.Camera();
      camera.position.z = 1;

      // Initialize scene
      const scene = new THREE.Scene();

      // Create geometry
      const geometry = new THREE.PlaneGeometry(2, 2);

      // Define uniforms
      const isDark = document.documentElement.classList.contains('dark');
      const uniforms = {
        time: { value: 1.0 },
        resolution: { value: new THREE.Vector2() },
        isDark: { value: isDark ? 1.0 : 0.0 },
      };

      // Vertex shader
      const vertexShader = `
        void main() {
          gl_Position = vec4( position, 1.0 );
        }
      `;

      // Fragment shader
      const fragmentShader = `
        #define TWO_PI 6.2831853072
        #define PI 3.14159265359

        precision highp float;
        uniform vec2 resolution;
        uniform float time;
        uniform float isDark;

        float random (in float x) {
            return fract(sin(x)*1e4);
        }
        float random (vec2 st) {
            return fract(sin(dot(st.xy,
                                 vec2(12.9898,78.233)))*
                43758.5453123);
        }

        void main(void) {
          vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);

          vec2 fMosaicScal = vec2(4.0, 2.0);
          vec2 vScreenSize = vec2(256,256);
          uv.x = floor(uv.x * vScreenSize.x / fMosaicScal.x) / (vScreenSize.x / fMosaicScal.x);
          uv.y = floor(uv.y * vScreenSize.y / fMosaicScal.y) / (vScreenSize.y / fMosaicScal.y);

          float t = time*0.06+random(uv.x)*0.4;
          float lineWidth = 0.0008;

          vec3 color = vec3(0.0);
          for(int j = 0; j < 3; j++){
            for(int i=0; i < 5; i++){
              color[j] += lineWidth*float(i*i) / abs(fract(t - 0.01*float(j)+float(i)*0.01)*1.0 - length(uv));
            }
          }

          // Adjust colors based on theme
          if (isDark > 0.5) {
            // Dark mode - vibrant colors
            gl_FragColor = vec4(color[2],color[1],color[0],1.0);
          } else {
            // Light mode - vibrant purple/blue tones with transparency
            vec3 lightColor = vec3(color[2] * 0.6, color[1] * 0.5, color[0] * 0.8);
            gl_FragColor = vec4(lightColor, 0.3);
          }
        }
      `;

      // Create material
      const material = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
      });

      // Create mesh and add to scene
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // Initialize renderer
      const renderer = new THREE.WebGLRenderer({ alpha: true });
      renderer.setPixelRatio(window.devicePixelRatio);
      container.appendChild(renderer.domElement);

      // Store references
      sceneRef.current = {
        camera,
        scene,
        renderer,
        uniforms,
        animationId: null,
      };

      // Handle resize
      const onWindowResize = () => {
        const rect = container.getBoundingClientRect();
        renderer.setSize(rect.width, rect.height);
        uniforms.resolution.value.x = renderer.domElement.width;
        uniforms.resolution.value.y = renderer.domElement.height;
      };

      onWindowResize();
      window.addEventListener('resize', onWindowResize, false);

      // Animation loop
      const animate = () => {
        sceneRef.current.animationId = requestAnimationFrame(animate);
        uniforms.time.value += 0.05;
        renderer.render(scene, camera);
      };

      animate();
      setShaderLoaded(true);
      if (process.env.NODE_ENV === 'development') {
        console.log('[ShaderAnimation] Shader initialized and animating! ✅');
      }
    } catch (error) {
      // Keep error logging even in production
      console.error('[ShaderAnimation] Error during initialization:', error);
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      style={{
        width: '100%',
        height: '100%',
        // CSS fallback gradient while shader loads
        background: shaderLoaded ? 'transparent' :
          'radial-gradient(ellipse at center, rgba(124, 58, 237, 0.15) 0%, rgba(124, 58, 237, 0.05) 50%, transparent 100%)',
      }}
      suppressHydrationWarning
    />
  );
}
