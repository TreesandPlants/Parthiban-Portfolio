import { useEffect, useRef } from "react";
import * as THREE from "three";

function StarField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer;

    // Create the WebGL renderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      });
    } catch (error) {
      // If WebGL is unavailable, keep the landing background black
      return;
    }

    renderer.setClearColor(0x000000, 0);

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 3;

    // Star count based on screen width
    const count = window.innerWidth < 600 ? 4000 : 8000;

    // Create star positions
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      let x, y, z;

      do {
        x = (Math.random() - 0.5) * 2000;
        y = (Math.random() - 0.5) * 2000;
        z = (Math.random() - 0.5) * 2000;
      } while (
        x * x + y * y + (z - 3) * (z - 3) < 150 * 150
      );

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    // Geometry
    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    // Star appearance
    const material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.2,
      sizeAttenuation: true,
    });

    // Create star particles
    const stars = new THREE.Points(geometry, material);

    scene.add(stars);

    // Responsive rendering
    function resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
      );

      renderer.setSize(width, height, false);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.render(scene, camera);
    }

    resize();

    // Animation
    let animationFrameId;

    function animate() {
      stars.rotation.y += 0.0001;

      renderer.render(scene, camera);

      animationFrameId = requestAnimationFrame(animate);
    }

    // Respect reduced-motion preferences
    if (!reducedMotion) {
      animationFrameId = requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize);

    // Cleanup when React removes the component
    return () => {
      cancelAnimationFrame(animationFrameId);

      window.removeEventListener("resize", resize);

      scene.remove(stars);

      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="stars"
      aria-hidden="true"
    />
  );
}

export default StarField;