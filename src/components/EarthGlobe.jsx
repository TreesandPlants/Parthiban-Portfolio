import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EARTH3D } from "../../earth3d-data.js";

function EarthGlobe() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      });
    } catch (error) {
      console.error("Earth WebGL initialization failed:", error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 3.3;

    // Earth group
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    // Texture loader
    const loader = new THREE.TextureLoader();

    const dayTexture = loader.load(EARTH3D.DAY);
    const normalTexture = loader.load(EARTH3D.NORMAL);
    const specTexture = loader.load(EARTH3D.SPEC);
    const cloudTexture = loader.load(EARTH3D.CLOUD);

    // Modern texture color-space settings
    dayTexture.colorSpace = THREE.SRGBColorSpace;
    cloudTexture.colorSpace = THREE.SRGBColorSpace;

    // Earth surface
    const earthGeometry = new THREE.SphereGeometry(1, 96, 96);

    const earthMaterial = new THREE.MeshPhongMaterial({
      map: dayTexture,
      normalMap: normalTexture,
      specularMap: specTexture,
      specular: new THREE.Color(0x444444),
      shininess: 18,
    });

    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earthGroup.add(earth);

    // Cloud layer
    const cloudGeometry = new THREE.SphereGeometry(1.008, 96, 96);

    const cloudMaterial = new THREE.MeshPhongMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
    earthGroup.add(clouds);

    // Earth's axial tilt
    earthGroup.rotation.z = 0.3;

    // Atmospheric glow
    const atmosphereGeometry = new THREE.SphereGeometry(1.012, 96, 96);

  const atmosphereMaterial = new THREE.ShaderMaterial({
  uniforms: {
    glowColor: {
      value: new THREE.Color(0x55b9ff),
    },
  },

  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);

      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;

      gl_Position = projectionMatrix * mvPosition;
    }
  `,

  fragmentShader: `
    uniform vec3 glowColor;

    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);

      float fresnel = 1.0 - max(dot(normal, viewDir), 0.0);

      fresnel = pow(fresnel, 5.5);

      gl_FragColor = vec4(glowColor, fresnel * 0.9);
    }
  `,

  transparent: true,
  blending: THREE.AdditiveBlending,
  side: THREE.BackSide,
  depthWrite: false,
});

    const atmosphere = new THREE.Mesh(
      atmosphereGeometry,
      atmosphereMaterial
    );

    earthGroup.add(atmosphere);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 3.0);
    sunLight.position.set(-4, 2.5, 5);
    scene.add(sunLight);

    // Resize
    function resize() {
      const width = canvas.clientWidth || 300;
      const height = canvas.clientHeight || 300;

      renderer.setSize(width, height, false);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.render(scene, camera);
    }

    resize();

    // Animation
    let frameId = null;

    function animate() {
      // Earth rotation
      earth.rotation.y += 0.0008;

      // Cloud layer rotates slightly faster
      clouds.rotation.y += 0.001;

      renderer.render(scene, camera);

      frameId = requestAnimationFrame(animate);
    }

    if (!reducedMotion) {
      frameId = requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize);

    // Cleanup
    return () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      window.removeEventListener("resize", resize);

      scene.remove(earthGroup);

      earthGeometry.dispose();
      cloudGeometry.dispose();
      atmosphereGeometry.dispose();

      earthMaterial.dispose();
      cloudMaterial.dispose();
      atmosphereMaterial.dispose();

      dayTexture.dispose();
      normalTexture.dispose();
      specTexture.dispose();
      cloudTexture.dispose();

      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="earth-globe-canvas"
      aria-label="Rotating Earth globe"
    />
  );
}

export default EarthGlobe;