import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import "./VectorVisualization.css";

const CLEAN_EPSILON = 0.000001;

function cleanVector(vector) {
  return vector.map((component) =>
    Math.abs(component) < CLEAN_EPSILON ? 0 : component
  );
}

// Matplotlib draws (x, y, z) as (East-West, North-South, Vertical).
// Three.js uses a Y-up axis convention, so the vertical (climb/descend)
// component is mapped to the three.js Y axis and the north-south
// component to the three.js Z axis - this keeps "up" actually pointing
// up on screen while preserving the original data.
function toSceneVector(vector) {
  return new THREE.Vector3(vector[0], vector[2], -vector[1]);
}

const VECTORS = [
  { key: "aircraft", label: "Aircraft Velocity (Va)", color: "#5b7fff" },
  { key: "wind", label: "Wind Velocity (Vw)", color: "#a06bff" },
  { key: "ground", label: "Ground Velocity (Vg)", color: "#34d399" },
];

export default function VectorVisualization({
  aircraftVector,
  windVector,
  groundVector,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // =================================
    // Scene / Camera / Renderer
    // =================================

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      width / height,
      0.1,
      10000
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;

    sceneRef.current = { scene, camera, renderer, controls, mount };

    // =================================
    // Lighting (for arrow cones)
    // =================================

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(3, 5, 4);
    scene.add(dirLight);

    // =================================
    // Resize Handling
    // =================================

    const handleResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    // =================================
    // Animation Loop
    // =================================

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;

    const { scene, camera, controls } = ctx;

    // =================================
    // Clear Previous Content
    // =================================

    const toRemove = scene.children.filter((child) => child.userData.dynamic);
    toRemove.forEach((child) => scene.remove(child));

    // =================================
    // Clean Vectors
    // =================================

    const aircraft = cleanVector(aircraftVector);
    const wind = cleanVector(windVector);
    const ground = cleanVector(groundVector);

    const vectors = { aircraft, wind, ground };

    // =================================
    // Find Maximum Vector Component
    // =================================

    const allValues = [...aircraft, ...wind, ...ground].map(Math.abs);
    const maxValue = Math.max(...allValues, 0) || 1;
    const limit = maxValue * 1.25;

    // =================================
    // Grid (X-Z plane in scene space,
    // i.e. the East-West / North-South
    // horizontal plane)
    // =================================

    const grid = new THREE.GridHelper(limit * 2, 10, 0x2a2f45, 0x2a2f45);
    grid.userData.dynamic = true;
    scene.add(grid);

    // =================================
    // Axis Lines
    // =================================

    const axisMaterial = new THREE.LineBasicMaterial({
      color: 0x9498b3,
      transparent: true,
      opacity: 0.5,
    });

    [
      [new THREE.Vector3(-limit, 0, 0), new THREE.Vector3(limit, 0, 0)],
      [new THREE.Vector3(0, -limit, 0), new THREE.Vector3(0, limit, 0)],
      [new THREE.Vector3(0, 0, -limit), new THREE.Vector3(0, 0, limit)],
    ].forEach((points) => {
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, axisMaterial);
      line.userData.dynamic = true;
      scene.add(line);
    });

    // =================================
    // Draw Vectors (Aircraft, Wind, Ground)
    // =================================

    VECTORS.forEach(({ key, color }) => {
      const raw = vectors[key];
      const dir = toSceneVector(raw);
      const length = dir.length();

      if (length < CLEAN_EPSILON) return;

      const normalized = dir.clone().normalize();

      const arrow = new THREE.ArrowHelper(
        normalized,
        new THREE.Vector3(0, 0, 0),
        length,
        new THREE.Color(color).getHex(),
        Math.min(length * 0.12, limit * 0.12),
        Math.min(length * 0.08, limit * 0.08)
      );

      arrow.userData.dynamic = true;
      arrow.line.material.linewidth = 2.5;
      scene.add(arrow);
    });

    // =================================
    // Camera Framing
    // =================================

    camera.position.set(limit * 1.4, limit * 1.1, limit * 1.4);
    camera.lookAt(0, 0, 0);
    controls.target.set(0, 0, 0);
    controls.update();
  }, [aircraftVector, windVector, groundVector]);

  return (
    <div className="vector-viz">
      <div className="vector-viz__canvas" ref={mountRef} />

      <div className="vector-viz__axis-label vector-viz__axis-label--x">
        X: East-West
      </div>
      <div className="vector-viz__axis-label vector-viz__axis-label--y">
        Y: North-South
      </div>
      <div className="vector-viz__axis-label vector-viz__axis-label--z">
        Z: Vertical
      </div>

      <div className="vector-viz__title">
        3D Space Vector Addition
        <br />
        Vg = Va + Vw
      </div>

      <div className="vector-viz__legend">
        {VECTORS.map(({ key, label, color }) => (
          <div className="vector-viz__legend-item" key={key}>
            <span
              className="vector-viz__legend-swatch"
              style={{ background: color }}
            />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
