"use client";

import * as React from "react";
import * as THREE from "three";

export interface HeroThreeSceneProps {
  className?: string;
}

export function HeroThreeScene({ className }: HeroThreeSceneProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.4);

    // Subtle studio lighting tuned for frosted crystal & modern teal
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x00b79e, 1.8);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9f7f2, 1.2);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    // Root sculpture group
    const root = new THREE.Group();
    scene.add(root);

    const isDark = () => document.documentElement.classList.contains("dark");

    // 1. Outer geodesic knowledge lattice wireframe
    const outerGeo = new THREE.IcosahedronGeometry(1.72, 1);
    const outerWireGeo = new THREE.EdgesGeometry(outerGeo);
    const outerWireMat = new THREE.LineBasicMaterial({
      color: 0x00b79e,
      transparent: true,
      opacity: isDark() ? 0.55 : 0.48,
    });
    const outerWire = new THREE.LineSegments(outerWireGeo, outerWireMat);
    root.add(outerWire);

    // 2. Translucent frosted crystal core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x00b79e,
      roughness: 0.18,
      metalness: 0.08,
      transmission: 0.55,
      thickness: 1.1,
      transparent: true,
      opacity: isDark() ? 0.36 : 0.24,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);

    const coreEdgesGeo = new THREE.EdgesGeometry(coreGeo);
    const coreEdgesMat = new THREE.LineBasicMaterial({
      color: isDark() ? 0x6ef0dc : 0x008f7b,
      transparent: true,
      opacity: 0.72,
    });
    const coreEdges = new THREE.LineSegments(coreEdgesGeo, coreEdgesMat);
    coreMesh.add(coreEdges);

    // 3. Three orbital precision rings (Physics, Chemistry, Maths/Biology)
    const ringConfigs = [
      { radius: 2.15, tube: 0.014, rx: 1.15, ry: 0.35, rz: 0.2, speed: 0.22 },
      { radius: 2.42, tube: 0.011, rx: -0.78, ry: 0.65, rz: -0.35, speed: -0.17 },
      { radius: 1.92, tube: 0.01, rx: 0.42, ry: -1.1, rz: 0.8, speed: 0.26 },
    ];

    const ringGeometries: THREE.TorusGeometry[] = [];
    const ringMaterials: THREE.MeshStandardMaterial[] = [];
    const rings: Array<{ mesh: THREE.Mesh; speed: number }> = [];

    for (const cfg of ringConfigs) {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x00b79e,
        roughness: 0.28,
        metalness: 0.35,
        transparent: true,
        opacity: isDark() ? 0.58 : 0.44,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      root.add(mesh);
      ringGeometries.push(geo);
      ringMaterials.push(mat);
      rings.push({ mesh, speed: cfg.speed });
    }

    // 4. Orbital satellite nodes on the outer vertices
    const vertexPositions = outerGeo.attributes.position;
    const uniqueVerts: THREE.Vector3[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < vertexPositions.count; i++) {
      const v = new THREE.Vector3(
        vertexPositions.getX(i),
        vertexPositions.getY(i),
        vertexPositions.getZ(i)
      );
      const key = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueVerts.push(v);
      }
    }

    const nodeGeo = new THREE.SphereGeometry(0.045, 14, 14);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x00b79e,
      emissive: 0x008a76,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    const instancedNodes = new THREE.InstancedMesh(
      nodeGeo,
      nodeMat,
      uniqueVerts.length
    );
    const dummy = new THREE.Object3D();
    uniqueVerts.forEach((v, idx) => {
      dummy.position.copy(v);
      dummy.scale.setScalar(idx % 3 === 0 ? 1.25 : 0.85);
      dummy.updateMatrix();
      instancedNodes.setMatrixAt(idx, dummy.matrix);
    });
    instancedNodes.instanceMatrix.needsUpdate = true;
    outerWire.add(instancedNodes);

    // 5. Delicate floating orbital dust field (sparse, architectural)
    const particleCount = 64;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 2.55 + Math.random() * 1.15;
      particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const pointsMat = new THREE.PointsMaterial({
      color: 0x00b79e,
      size: 0.045,
      transparent: true,
      opacity: isDark() ? 0.65 : 0.45,
    });
    const points = new THREE.Points(pointsGeo, pointsMat);
    root.add(points);

    // Pointer interaction (smooth damped parallax)
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    };
    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave);

    // Theme observer so material subtlety adapts immediately on .dark toggle
    const updateThemeMaterials = () => {
      const dark = isDark();
      outerWireMat.opacity = dark ? 0.56 : 0.46;
      coreMat.opacity = dark ? 0.36 : 0.22;
      coreEdgesMat.color.setHex(dark ? 0x6ef0dc : 0x008f7b);
      pointsMat.opacity = dark ? 0.68 : 0.45;
      ringMaterials.forEach((m) => {
        m.opacity = dark ? 0.58 : 0.42;
      });
    };
    const themeObserver = new MutationObserver(updateThemeMaterials);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      if (!prefersReduced) {
        outerWire.rotation.y = elapsed * 0.14;
        outerWire.rotation.x = Math.sin(elapsed * 0.22) * 0.14;

        coreMesh.rotation.y = -elapsed * 0.28;
        coreMesh.rotation.z = elapsed * 0.16;

        points.rotation.y = elapsed * 0.04;

        for (const r of rings) {
          r.mesh.rotation.z += r.speed * 0.008;
        }
      }

      root.rotation.y = pointer.x * 0.36;
      root.rotation.x = pointer.y * 0.24;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    if (prefersReduced) {
      renderer.render(scene, camera);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      themeObserver.disconnect();
      resizeObserver.disconnect();

      outerGeo.dispose();
      outerWireGeo.dispose();
      outerWireMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      coreEdgesGeo.dispose();
      coreEdgesMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      ringGeometries.forEach((g) => g.dispose());
      ringMaterials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
    />
  );
}
