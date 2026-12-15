import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EARTH3D } from "../../earth3d-data.js";
import mercuryTextureUrl from "../assets/planets/mercury.jpg";
import venusTextureUrl from "../assets/planets/venus.jpg";
import venusAtmosphereUrl from "../assets/planets/venus-atmosphere.jpg";
import marsTextureUrl from "../assets/planets/mars.jpg";
import jupiterTextureUrl from "../assets/planets/jupiter.jpg";
import saturnTextureUrl from "../assets/planets/saturn.jpg";
import uranusTextureUrl from "../assets/planets/uranus.jpg";
import neptuneTextureUrl from "../assets/planets/neptune.jpg";
import sunTextureUrl from "../assets/planets/sun.jpg";

function SolarSystem({
  onEnter,
  onEarthHover,
  onDepartureStart,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    // Solar System visual scale controls
const PLANET_SIZE_SCALE = 1.4;
const ORBIT_SPACING_SCALE = 1.2;
    // Parent group for manual viewing rotation
const viewGroup = new THREE.Group();
scene.add(viewGroup);

// Main Solar System group
const solarSystemGroup = new THREE.Group();
viewGroup.add(solarSystemGroup);


// Starfield
const starGeometry = new THREE.BufferGeometry();

const starCount = window.innerWidth < 768 ? 1800 : 3500;

const starPositions = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);
const starColors = new Float32Array(starCount * 3);

const starColorOptions = [
  new THREE.Color(0xffffff), // White
  new THREE.Color(0xc9e4ff), // Cool blue
  new THREE.Color(0xffe5c2), // Warm white
];

for (let i = 0; i < starCount; i++) {
  const radius = THREE.MathUtils.randFloat(80, 180);
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(THREE.MathUtils.randFloat(-1, 1));

  starPositions[i * 3] =
    radius * Math.sin(phi) * Math.cos(theta);

  starPositions[i * 3 + 1] =
    radius * Math.sin(phi) * Math.sin(theta);

  starPositions[i * 3 + 2] =
    radius * Math.cos(phi);

  // Different star sizes
  starSizes[i] = THREE.MathUtils.randFloat(0.08, 0.24);

  // Slight color variations
  const color =
    starColorOptions[
      Math.floor(Math.random() * starColorOptions.length)
    ];

  starColors[i * 3] = color.r;
  starColors[i * 3 + 1] = color.g;
  starColors[i * 3 + 2] = color.b;
}

starGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3)
);

starGeometry.setAttribute(
  "color",
  new THREE.BufferAttribute(starColors, 3)
);

const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.16,
  vertexColors: true,
  transparent: true,
  opacity: 0.9,
  sizeAttenuation: true,
  depthWrite: false,
});

const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// Star twinkling data
const starTwinkleSpeeds = new Float32Array(starCount);
const starTwinklePhases = new Float32Array(starCount);

for (let i = 0; i < starCount; i++) {
  starTwinkleSpeeds[i] = THREE.MathUtils.randFloat(0.5, 1.5);
  starTwinklePhases[i] = Math.random() * Math.PI * 2;
}

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffffff, 220, 300);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Sun
const sunTexture = new THREE.TextureLoader().load(sunTextureUrl);

const sunGeometry = new THREE.SphereGeometry(1.8, 64, 64);

const sunMaterial = new THREE.MeshBasicMaterial({
  map: sunTexture,
  transparent: true,
  opacity: 1,
  depthWrite: false,
});

const sun = new THREE.Mesh(sunGeometry, sunMaterial);
solarSystemGroup.add(sun);

    // Soft sun glow
const glowGeometry = new THREE.SphereGeometry(2.4, 48, 48);

const glowMaterial = new THREE.MeshBasicMaterial({
  color: 0xff8c24,
  transparent: true,
  opacity: 0.19,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const sunGlow = new THREE.Mesh(glowGeometry, glowMaterial);
solarSystemGroup.add(sunGlow);

    // Planet data
    const planetData = [
      {
        name: "Mercury",
        radius: 0.34,
        orbit: 4,
        color: 0xb5b0a8,
        speed: 0.95,
        rotation: 1.4,
        tilt: 0.03,
        phase: 0.2,
      },
      {
        name: "Venus",
        radius: 0.58,
        orbit: 6.2,
        color: 0xe4bc87,
        speed: 0.72,
        rotation: -0.5,
        tilt: 2.64,
        phase: 2.3,
      },
      {
        name: "Earth",
        radius: 0.68,
        orbit: 8.7,
        color: 0x3189ff,
        speed: 0.52,
        rotation: 2.2,
        tilt: 0.41,
        phase: 4.6,
      },
      {
        name: "Mars",
        radius: 0.48,
        orbit: 11.4,
        color: 0xc96842,
        speed: 0.39,
        rotation: 1.8,
        tilt: 0.44,
        phase: 1.2,
      },
      {
        name: "Jupiter",
        radius: 1.35,
        orbit: 15.2,
        color: 0xd7b18a,
        speed: 0.22,
        rotation: 2.6,
        tilt: 0.05,
        phase: 3.5,
      },
      {
        name: "Saturn",
        radius: 1.12,
        orbit: 19.2,
        color: 0xe5cc99,
        speed: 0.16,
        rotation: 2.3,
        tilt: 0.47,
        rings: true,
        phase: 5.4,
      },
      {
        name: "Uranus",
        radius: 0.85,
        orbit: 23,
        color: 0x8ad9e7,
        speed: 0.12,
        rotation: 1.5,
        tilt: 1.7,
        phase: 2.8,
      },
      {
        name: "Neptune",
        radius: 0.82,
        orbit: 26.5,
        color: 0x416bff,
        speed: 0.09,
        rotation: 2.0,
        tilt: 0.49,
        phase: 0.8,
      },
    ];

    const planets = [];
    const orbitLines = [];
    const departurePlanets = [];

    // Earth textures
const textureLoader = new THREE.TextureLoader();

const earthDayTexture = textureLoader.load(EARTH3D.DAY);
const earthNormalTexture = textureLoader.load(EARTH3D.NORMAL);
const earthSpecTexture = textureLoader.load(EARTH3D.SPEC);
const earthCloudTexture = textureLoader.load(EARTH3D.CLOUD);

// Other planet surface textures
const planetTextures = {
  Mercury: textureLoader.load(mercuryTextureUrl),
  Venus: textureLoader.load(venusTextureUrl),
  Mars: textureLoader.load(marsTextureUrl),
  Jupiter: textureLoader.load(jupiterTextureUrl),
  Saturn: textureLoader.load(saturnTextureUrl),
  Uranus: textureLoader.load(uranusTextureUrl),
  Neptune: textureLoader.load(neptuneTextureUrl),
};

const venusAtmosphereTexture = textureLoader.load(venusAtmosphereUrl);
venusAtmosphereTexture.colorSpace = THREE.SRGBColorSpace;

// Set correct color space for color textures
Object.values(planetTextures).forEach((texture) => {
  texture.colorSpace = THREE.SRGBColorSpace;
});

earthDayTexture.colorSpace = THREE.SRGBColorSpace;
earthCloudTexture.colorSpace = THREE.SRGBColorSpace;

// Earth interaction
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let earthMesh = null;
let earthReticle = null;
// Track whether the pointer is currently over Earth
let earthHoverActive = false;

function updateEarthHover(isHovering) {
  if (earthHoverActive === isHovering) return;

  earthHoverActive = isHovering;
  onEarthHover?.(isHovering);
}

// Drag-to-rotate interaction
let isPointerDown = false;
let isDragging = false;
let hasDragged = false;
let suppressClick = false;

let previousPointerX = 0;
let previousPointerY = 0;

let dragVelocityX = 0;
let dragVelocityY = 0;

const dragSensitivity = 0.005;
const momentumDamping = 0.92;
const dragThreshold = 0.85;

// Camera transition
let transitionStarted = false;
let transitionComplete = false;

let transitionStartTime = 0;
const transitionDuration = 3000; // 3 seconds

const cameraStartPosition = new THREE.Vector3();
const cameraEndPosition = new THREE.Vector3();

const lookStartPosition = new THREE.Vector3();
const lookEndPosition = new THREE.Vector3();

const transitionEarthPosition = new THREE.Vector3();
const cameraDirection = new THREE.Vector3();

const transitionClock = new THREE.Clock();

    // Create orbit paths and planets
    planetData.forEach((data) => {
      // Orbit path
const scaledOrbit = data.orbit * ORBIT_SPACING_SCALE;

// Soft outer glow
const glowGeometry = new THREE.RingGeometry(
  scaledOrbit - 0.075,
  scaledOrbit + 0.075,
  256
);

const glowMaterial = new THREE.MeshBasicMaterial({
  color: 0x62baff,
  transparent: true,
  opacity: 0.075,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const orbitGlow = new THREE.Mesh(glowGeometry, glowMaterial);

orbitGlow.rotation.x = Math.PI / 2;
orbitGlow.userData.baseOpacity = glowMaterial.opacity;

solarSystemGroup.add(orbitGlow);
orbitLines.push(orbitGlow);

// Main orbital line
const orbitGeometry = new THREE.RingGeometry(
  scaledOrbit - 0.012,
  scaledOrbit + 0.012,
  256
);

const orbitMaterial = new THREE.MeshBasicMaterial({
  color: 0x9cc9e8,
  transparent: true,
  opacity: 0.75,
  side: THREE.DoubleSide,
  depthWrite: false,
});

const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);

orbit.rotation.x = Math.PI / 2;
orbit.userData.baseOpacity = orbitMaterial.opacity;

solarSystemGroup.add(orbit);
orbitLines.push(orbit);
      // Revolution pivot — controls orbital movement around the Sun
const pivot = new THREE.Group();
solarSystemGroup.add(pivot);

// Give each planet a natural starting orbital position
pivot.rotation.y = data.phase;

// Orbital position — places the planet on its own orbit
const orbitPosition = new THREE.Group();
orbitPosition.position.x =
  data.orbit * ORBIT_SPACING_SCALE;
pivot.add(orbitPosition);

// Axial tilt — affects the planet, not its orbital radius
const axis = new THREE.Group();
axis.rotation.z = data.tilt;
orbitPosition.add(axis);

      // Planet sphere
const planetRadius = data.radius * PLANET_SIZE_SCALE;

const geometry = new THREE.SphereGeometry(
  planetRadius,
  64,
  64
);

let material;
let clouds = null;
let atmosphere = null;

if (data.name === "Earth") {
  // Realistic Earth surface
  material = new THREE.MeshPhongMaterial({
    map: earthDayTexture,
    normalMap: earthNormalTexture,
    specularMap: earthSpecTexture,
    specular: new THREE.Color(0x444444),
    shininess: 18,
  });
} else {
  // Textured materials for other planets
  material = new THREE.MeshStandardMaterial({
    map: planetTextures[data.name] || null,
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
  });
}

const planet = new THREE.Mesh(geometry, material);

// Planet stays centered inside the axial-tilt group
planet.position.set(0, 0, 0);
axis.add(planet);

// Store Earth's mesh for click detection
if (data.name === "Earth") {
  earthMesh = planet;

  // Earth targeting reticle
  earthReticle = new THREE.Group();

  const reticleRadius = planetRadius * 1.18;

  // Outer circular ring
  const reticleGeometry = new THREE.RingGeometry(
    reticleRadius,
    reticleRadius * 1.018,
    96
  );

  const reticleMaterial = new THREE.MeshBasicMaterial({
    color: 0x75e8df,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const reticleRing = new THREE.Mesh(
    reticleGeometry,
    reticleMaterial
  );

  reticleRing.renderOrder = 5;
  earthReticle.add(reticleRing);

  // Four corner targeting markers
  const inner = reticleRadius * 0.82;
  const outer = reticleRadius * 1.08;

  const markerPoints = [
    new THREE.Vector3(-inner, -outer, 0),
    new THREE.Vector3(-outer, -outer, 0),
    new THREE.Vector3(-outer, -outer, 0),
    new THREE.Vector3(-outer, -inner, 0),

    new THREE.Vector3(inner, -outer, 0),
    new THREE.Vector3(outer, -outer, 0),
    new THREE.Vector3(outer, -outer, 0),
    new THREE.Vector3(outer, -inner, 0),

    new THREE.Vector3(-inner, outer, 0),
    new THREE.Vector3(-outer, outer, 0),
    new THREE.Vector3(-outer, outer, 0),
    new THREE.Vector3(-outer, inner, 0),

    new THREE.Vector3(inner, outer, 0),
    new THREE.Vector3(outer, outer, 0),
    new THREE.Vector3(outer, outer, 0),
    new THREE.Vector3(outer, inner, 0),
  ];

  const markerGeometry = new THREE.BufferGeometry()
    .setFromPoints(markerPoints);

  const markerMaterial = new THREE.LineBasicMaterial({
    color: 0xa4fff0,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });

  const markers = new THREE.LineSegments(
    markerGeometry,
    markerMaterial
  );

  markers.renderOrder = 6;
  earthReticle.add(markers);

  // Attach reticle to Earth
  earthReticle.visible = false;
  planet.add(earthReticle);
}

// Venus atmospheric cloud layer
let venusClouds = null;

if (data.name === "Venus") {
  const cloudGeometry = new THREE.SphereGeometry(
    planetRadius * 1.015,
    48,
    48
  );

  const cloudMaterial = new THREE.MeshPhongMaterial({
    map: venusAtmosphereTexture,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  venusClouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
  planet.add(venusClouds);
}

// Earth-only details
if (data.name === "Earth") {
  // Cloud layer
  const cloudGeometry = new THREE.SphereGeometry(
    planetRadius * 1.008,
    64,
    64
  );

  const cloudMaterial = new THREE.MeshPhongMaterial({
    map: earthCloudTexture,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
  planet.add(clouds);

  // Atmospheric glow
  const atmosphereGeometry = new THREE.SphereGeometry(
    planetRadius * 1.025,
    64,
    64
  );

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

    // Softer atmospheric rim
    fresnel = pow(fresnel, 3.8);

    // Gentle glow intensity
    float intensity = fresnel * 0.65;

    gl_FragColor = vec4(glowColor, intensity);
  }
`,

    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
  });

  atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
  );

  planet.add(atmosphere);
}

      // Saturn's detailed ring system
if (data.rings) {
  const ringBands = [
    { inner: 1.28, outer: 1.48, opacity: 0.42, color: 0x9b8968 },
    { inner: 1.49, outer: 1.72, opacity: 0.72, color: 0xc9b48c },
    { inner: 1.73, outer: 1.82, opacity: 0.22, color: 0x88765b },
    { inner: 1.84, outer: 2.08, opacity: 0.65, color: 0xd5c29b },
    { inner: 2.09, outer: 2.18, opacity: 0.30, color: 0x9b8968 },
    { inner: 2.19, outer: 2.32, opacity: 0.58, color: 0xbca680 },
  ];

  ringBands.forEach((band) => {
    const ringGeometry = new THREE.RingGeometry(
      planetRadius * band.inner,
      planetRadius * band.outer,
      160
    );

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: band.color,
      transparent: true,
      opacity: band.opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const ring = new THREE.Mesh(ringGeometry, ringMaterial);

    // Ring plane inclination
    ring.rotation.x = Math.PI / 2.15;

    // Slight variation in ring shading
    ring.renderOrder = 2;

    planet.add(ring);
  });
}

      planets.push({
  pivot,
  orbitPosition,
  planet,
  clouds,
  orbit: data.orbit,
  speed: data.speed,
  rotation: data.rotation,
});

// Track non-Earth planets and prepare their materials for fading.
if (data.name !== "Earth") {
  const fadeMaterials = new Set();

  planet.traverse((child) => {
    if (!child.isMesh || !child.material) return;

    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];

    materials.forEach((mat) => {
      if (!fadeMaterials.has(mat)) {
        fadeMaterials.add(mat);

        // Enable transparency before the transition starts.
        mat.transparent = true;
        mat.needsUpdate = true;
      }
    });
  });

  departurePlanets.push({
    materials: [...fadeMaterials].map((mat) => ({
      material: mat,
      originalOpacity: mat.opacity,
    })),
  });
}
    });

function handlePointerDown(event) {
  updateEarthHover(false);
  if (transitionStarted) return;

  isPointerDown = true;
  isDragging = true;
  hasDragged = false;

  previousPointerX = event.clientX;
  previousPointerY = event.clientY;

  dragVelocityX = 0;
  dragVelocityY = 0;

  canvas.style.cursor = "grab";

  canvas.setPointerCapture(event.pointerId);
}

function handlePointerMove(event) {
  if (!isPointerDown || transitionStarted) return;

  const deltaX = event.clientX - previousPointerX;
  const deltaY = event.clientY - previousPointerY;

  if (Math.abs(deltaX) + Math.abs(deltaY) > 0) {
    hasDragged = true;
  }

  previousPointerX = event.clientX;
  previousPointerY = event.clientY;

  if (!hasDragged) return;

  dragVelocityY = deltaX * dragSensitivity;
  dragVelocityX = deltaY * dragSensitivity;

  viewGroup.rotation.y += dragVelocityY;
  viewGroup.rotation.x += dragVelocityX;

  viewGroup.rotation.x = THREE.MathUtils.clamp(
    viewGroup.rotation.x,
    -1.15,
    1.15
  );

  canvas.style.cursor = "grabbing";
}

function handlePointerUp() {
  if (!isPointerDown) return;

  isPointerDown = false;
  isDragging = false;

  if (hasDragged) {
    suppressClick = true;
  }

  canvas.style.cursor = "default";
}

function handlePointerCancel() {
  updateEarthHover(false);
  isPointerDown = false;
  isDragging = false;
  hasDragged = false;

  dragVelocityX = 0;
  dragVelocityY = 0;

  canvas.style.cursor = "default";
}

function handlePointerLeave() {
  if (!isPointerDown && earthReticle) {
    earthReticle.visible = false;
    canvas.style.cursor = "default";
  }
}

// Earth interaction
function checkEarthClick(event) {
  if (suppressClick) {
  suppressClick = false;
  return;
}
  if (!earthMesh || !onEnter || transitionStarted) return;

  const rect = canvas.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObject(earthMesh, false);

 if (intersects.length > 0) {
  updateEarthHover(false);
  transitionStarted = true;
  // Notify landing page that Earth departure has started
  onDepartureStart?.();

  // Get Earth's actual world position
  earthMesh.getWorldPosition(transitionEarthPosition);

    // Save current camera position
    cameraStartPosition.copy(camera.position);

    // Save current camera look direction
    camera.getWorldDirection(cameraDirection);

    lookStartPosition.copy(camera.position).add(cameraDirection);

    // Direction from Earth toward the current camera
    cameraDirection
      .copy(camera.position)
      .sub(transitionEarthPosition)
      .normalize();

    // Calculate a responsive distance so Earth occupies
// approximately 15% of the viewport height.
const earthDiameter = 2 * 0.68 * PLANET_SIZE_SCALE;
const verticalFov = THREE.MathUtils.degToRad(camera.fov);
const desiredEarthHeight = 0.45;

const finalDistance =
  earthDiameter /
  (2 * Math.tan(verticalFov / 2) * desiredEarthHeight);

    cameraEndPosition
      .copy(transitionEarthPosition)
      .add(cameraDirection.clone().multiplyScalar(finalDistance));

    // Final camera target: Earth's center
    lookEndPosition.copy(transitionEarthPosition);

    // Start transition timer
    transitionStartTime = transitionClock.getElapsedTime();

    canvas.style.cursor = "default";
  }
}

function updateCursor(event) {
  if (isPointerDown || transitionStarted) {
    updateEarthHover(false);
    return;
  }

  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const intersects = raycaster.intersectObject(earthMesh, false);
  if (earthReticle) {
  earthReticle.visible = intersects.length > 0;
}

  const isHoveringEarth = intersects.length > 0;

  canvas.style.cursor = isHoveringEarth
    ? "pointer"
    : "grab";

  updateEarthHover(isHoveringEarth);
}

// Calculate the actual outer boundary of the Solar System
const saturnRingOuterRadius = 2.32;

const maxOrbitRadius = Math.max(
  ...planetData.map((data) => {
    const planetRadius = data.radius * PLANET_SIZE_SCALE;

    const outerExtent = data.rings
      ? planetRadius * saturnRingOuterRadius
      : planetRadius;

    return (
      data.orbit * ORBIT_SPACING_SCALE +
      outerExtent
    );
  })
);

const solarSystemRadius = maxOrbitRadius;

    // Responsive solar system framing
function resize() {
  const width = canvas.parentElement?.clientWidth || window.innerWidth;
  const height = canvas.parentElement?.clientHeight || window.innerHeight;

  if (!width || !height) return;

  const aspect = width / height;

  const isPortrait = aspect < 0.85;
  const isCompact = width < 1024;
  const isWide = width >= 1440;

  const orbitScale = 1;

  // Responsive Solar System orientation
  if (!transitionStarted) {
    solarSystemGroup.rotation.z = isPortrait
      ? Math.PI / 2
      : 0;
  }

  // Responsive camera field of view
  camera.fov = isPortrait ? 55 : isCompact ? 48 : 45;
  camera.aspect = aspect;

  // Apply responsive orbit scaling
if (!transitionStarted) {
  // Orbit geometry already includes ORBIT_SPACING_SCALE.
  // Apply only the responsive scale here.
  orbitLines.forEach((orbitLine) => {
    orbitLine.scale.setScalar(orbitScale);
  });

  // Keep each planet exactly on its corresponding orbit.
  planets.forEach(({ orbitPosition, orbit }) => {
    orbitPosition.position.x =
      orbit * ORBIT_SPACING_SCALE * orbitScale;
  });
}

  // Use actual orbital bounds
const outerRadius = solarSystemRadius * orbitScale;

// Camera field of view
const verticalFov = THREE.MathUtils.degToRad(camera.fov);

const horizontalFov = 2 * Math.atan(
  Math.tan(verticalFov / 2) * aspect
);

// Fit the system to the available viewport
const distanceHeight =
  outerRadius / Math.tan(verticalFov / 2);

const distanceWidth =
  outerRadius / Math.tan(horizontalFov / 2);

// Use both viewport dimensions to prevent clipping
const distance = Math.max(
  distanceHeight,
  distanceWidth
);

// Responsive margin
const framingMargin = isPortrait
  ? 1.12
  : isCompact
    ? 1.10
    : isWide
      ? 1.08
      : 1.12;

// Slightly enlarge the Solar System on desktop
const desktopZoom = isWide ? 0.84 : 1;


// Reserve visual space for the landing text
const cameraDistance =
  distance * framingMargin * desktopZoom * 1.08;

// Shift the solar system upward in the viewport
const verticalTargetOffset = solarSystemRadius * 0.30;

// Update camera before Earth departure
if (!transitionStarted) {
  if (isPortrait) {
    camera.position.set(cameraDistance, 0, 0);
  } else {
    camera.position.set(0, cameraDistance * 0.55, cameraDistance);
  }

  camera.lookAt(0, -verticalTargetOffset, 0);
}


camera.updateProjectionMatrix();

  renderer.setSize(width, height);

  console.log("Responsive Solar System:", {
    width,
    height,
    aspect: aspect.toFixed(2),
    layout: isPortrait ? "portrait" : isCompact ? "compact" : isWide ? "wide" : "standard",
    orbitScale: orbitScale.toFixed(2),
    cameraDistance: camera.position.length().toFixed(2),
  });
}

    resize();

canvas.style.touchAction = "none";

canvas.addEventListener("pointerdown", handlePointerDown);
canvas.addEventListener("pointermove", handlePointerMove);
canvas.addEventListener("pointermove", updateCursor);
canvas.addEventListener("pointerup", handlePointerUp);
canvas.addEventListener("pointercancel", handlePointerCancel);
canvas.addEventListener("pointerleave", handlePointerLeave);

canvas.addEventListener("click", checkEarthClick);

// Observe the actual Solar System container
const resizeObserver = new ResizeObserver(() => {
  resize();
});

resizeObserver.observe(canvas.parentElement);

    // Animation
    const clock = new THREE.Clock();
    let frameId;
    let disposed = false;

    function animate() {
  if (disposed) return;

  frameId = requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  // Gentle Earth targeting rotation
if (earthReticle && earthReticle.visible && !transitionStarted) {
  earthReticle.rotation.z += delta * 0.35;
}

  // Sun rotation
  sun.rotation.y += delta * 0.025;

  // Starfield rotation
  stars.rotation.y += delta * 0.002;
  // Subtle star twinkling
const twinkleTime = clock.elapsedTime;

starMaterial.opacity =
  0.78 + Math.sin(twinkleTime * 1.2) * 0.08;
  stars.rotation.x += delta * 0.0005;

  // Smooth viewing rotation with momentum
if (!transitionStarted && !isPointerDown) {
  const frameScale = delta * 60;

  viewGroup.rotation.y += dragVelocityY * frameScale;
  viewGroup.rotation.x += dragVelocityX * frameScale;

  viewGroup.rotation.x = THREE.MathUtils.clamp(
    viewGroup.rotation.x,
    -1.15,
    1.15
  );

  // Smooth momentum damping
  const damping = Math.pow(momentumDamping, frameScale);

  dragVelocityX *= damping;
  dragVelocityY *= damping;

  if (Math.abs(dragVelocityX) < 0.00001) {
    dragVelocityX = 0;
  }

  if (Math.abs(dragVelocityY) < 0.00001) {
    dragVelocityY = 0;
  }
}

  // Normal Solar System animation
  if (!transitionStarted) {
    planets.forEach(({ pivot, planet, clouds, speed, rotation }) => {
      // Orbit around the Sun
      pivot.rotation.y += delta * speed * 0.18;

      // Planet rotation
      planet.rotation.y += delta * rotation;

      // Earth cloud rotation
      if (clouds) {
        clouds.rotation.y += delta * 0.001;
      }
    });
  }

  // Earth camera departure
  if (transitionStarted && !transitionComplete) {
    const elapsed = transitionClock.getElapsedTime() - transitionStartTime;

    const progress = THREE.MathUtils.clamp(
      elapsed / (transitionDuration / 1000),
      0,
      1
    );

    // Smooth cinematic easing
    const eased = progress * progress * (3 - 2 * progress);
    // Fade Sun and its outer glow
sunMaterial.opacity = 1 - eased;

sunGlow.material.opacity = 0.19 * (1 - eased);

 // Fade orbital paths smoothly during Earth departure
const orbitFade = 1 - eased;

orbitLines.forEach((orbitLine) => {
  const material = orbitLine.material;

  material.transparent = true;
  material.depthWrite = false;

  material.opacity =
    orbitLine.userData.baseOpacity * orbitFade;

  if (progress >= 1) {
    orbitLine.visible = false;
  }
});

// Fade other planets and their details
departurePlanets.forEach(({ materials }) => {
  materials.forEach(({ material, originalOpacity }) => {
    material.opacity = originalOpacity * (1 - eased);
  });
});

    // Move camera toward Earth
    camera.position.lerpVectors(
      cameraStartPosition,
      cameraEndPosition,
      eased
    );

    // Move camera focus toward Earth's center
    const currentLookTarget = new THREE.Vector3().lerpVectors(
      lookStartPosition,
      lookEndPosition,
      eased
    );

    camera.lookAt(currentLookTarget);

    if (progress >= 1) {
      transitionComplete = true;

      camera.position.copy(cameraEndPosition);
      camera.lookAt(lookEndPosition);

      // Trigger the next transition only after camera departure
      onEnter();
    }
  }

  renderer.render(scene, camera);
}

    animate();

    // Cleanup
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointermove", updateCursor);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerCancel);

      canvas.removeEventListener("click", checkEarthClick);

      canvas.style.cursor = "default";
      canvas.style.touchAction = "";

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      earthDayTexture.dispose();
earthNormalTexture.dispose();
earthSpecTexture.dispose();
earthCloudTexture.dispose();

venusAtmosphereTexture.dispose();

Object.values(planetTextures).forEach((texture) => {
  texture.dispose();
});
      updateEarthHover(false);
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="solar-system-canvas"
      aria-label="Animated solar system"
    />
  );
}

export default SolarSystem;