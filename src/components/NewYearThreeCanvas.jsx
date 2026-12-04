import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NewYearThreeCanvas({ className = "", style = {} }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let width = mount.clientWidth || window.innerWidth;
    let height = mount.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x28050a, 0.022);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.set(0, 0, 15);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    mount.appendChild(renderer.domElement);

    // Warm Marquee & Neon Party Lighting
    const ambientLight = new THREE.AmbientLight(0xffe9b5, 0.9);
    scene.add(ambientLight);

    const goldLight = new THREE.DirectionalLight(0xf7d05b, 1.4);
    goldLight.position.set(8, 12, 10);
    scene.add(goldLight);

    const cyanLight = new THREE.DirectionalLight(0x00d4ff, 0.85);
    cyanLight.position.set(-8, -4, 6);
    scene.add(cyanLight);

    const pinkLight = new THREE.DirectionalLight(0xe639ff, 0.75);
    pinkLight.position.set(8, -6, 4);
    scene.add(pinkLight);

    // Soft radial particle spark texture
    const createSparkTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
      gradient.addColorStop(0.25, "rgba(247, 208, 91, 0.95)");
      gradient.addColorStop(0.6, "rgba(230, 57, 255, 0.45)");
      gradient.addColorStop(1, "rgba(40, 5, 10, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(canvas);
    };

    const sparkTexture = createSparkTexture();

    // 1. Floating Golden & Neon Confetti Particles
    const ambientCount = 340;
    const ambientGeo = new THREE.BufferGeometry();
    const ambientPos = new Float32Array(ambientCount * 3);
    const ambientCols = new Float32Array(ambientCount * 3);
    const ambientVels = [];

    const partyPalette = [
      new THREE.Color(0xf7d05b), // Marquee Gold
      new THREE.Color(0x00d4ff), // Neon Cyan
      new THREE.Color(0xe639ff), // Neon Magenta
      new THREE.Color(0xf8b52c), // Rich Amber Gold
      new THREE.Color(0xff2e63), // Crimson Neon
      new THREE.Color(0xfff4d6), // Warm Champagne
    ];

    for (let i = 0; i < ambientCount; i++) {
      ambientPos[i * 3] = (Math.random() - 0.5) * 40;
      ambientPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
      ambientPos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;

      const col = partyPalette[Math.floor(Math.random() * partyPalette.length)];
      ambientCols[i * 3] = col.r;
      ambientCols[i * 3 + 1] = col.g;
      ambientCols[i * 3 + 2] = col.b;

      ambientVels.push({
        vx: (Math.random() - 0.5) * 0.01,
        vy: Math.random() * 0.014 + 0.004,
        swaySpeed: Math.random() * 1.8 + 0.8,
        swayAmp: Math.random() * 0.008 + 0.003,
      });
    }

    ambientGeo.setAttribute("position", new THREE.BufferAttribute(ambientPos, 3));
    ambientGeo.setAttribute("color", new THREE.BufferAttribute(ambientCols, 3));

    const ambientMat = new THREE.PointsMaterial({
      size: 0.36,
      map: sparkTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
      opacity: 0.85,
    });

    const ambientParticles = new THREE.Points(ambientGeo, ambientMat);
    scene.add(ambientParticles);

    // 2. Interactive Neon Party Bursts on Click / Tap
    const bursts = [];
    const maxBursts = 12;

    const burstPalettes = [
      [0xf7d05b, 0xf8b52c, 0xffffff, 0xfff3a8], // Marquee Gold
      [0x00d4ff, 0x38bdf8, 0xffffff, 0x80f0ff], // Neon Cyan
      [0xe639ff, 0xd946ef, 0xffffff, 0xf5a6ff], // Neon Pink
      [0xff2e63, 0xf7d05b, 0xffffff, 0xff80a0], // Crimson & Gold
    ];

    const triggerPartyBurst = (originX, originY, originZ = -1) => {
      if (bursts.length > maxBursts) {
        const oldest = bursts.shift();
        scene.remove(oldest.points);
        scene.remove(oldest.flash);
        oldest.geo.dispose();
        oldest.mat.dispose();
      }

      const sparkCount = 75;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(sparkCount * 3);
      const cols = new Float32Array(sparkCount * 3);
      const velocities = [];

      const palette = burstPalettes[Math.floor(Math.random() * burstPalettes.length)];

      for (let i = 0; i < sparkCount; i++) {
        pos[i * 3] = originX;
        pos[i * 3 + 1] = originY;
        pos[i * 3 + 2] = originZ;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const speed = Math.random() * 0.16 + 0.05;

        velocities.push({
          vx: speed * Math.sin(phi) * Math.cos(theta),
          vy: speed * Math.sin(phi) * Math.sin(theta),
          vz: speed * Math.cos(phi),
          drag: 0.96,
          gravity: -0.0022,
        });

        const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
        cols[i * 3] = c.r;
        cols[i * 3 + 1] = c.g;
        cols[i * 3 + 2] = c.b;
      }

      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.5,
        map: sparkTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexColors: true,
        opacity: 1,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      const flash = new THREE.PointLight(palette[0], 3.2, 9);
      flash.position.set(originX, originY, originZ);
      scene.add(flash);

      bursts.push({ points, geo, mat, flash, velocities, count: sparkCount, life: 1.0, decay: 0.017 });
    };

    // 3. Floating Geometric Party Accents (Gold Stars / Neon Rings)
    const floatingShapes = [];
    const ringGeo = new THREE.TorusGeometry(0.65, 0.06, 12, 36);
    const diamondGeo = new THREE.OctahedronGeometry(0.32, 0);

    const shapeSpecs = [
      { geo: ringGeo, color: 0x00d4ff, x: -9.5, y: 4.5, z: -4, rx: 0.008, ry: 0.012 },
      { geo: ringGeo, color: 0xe639ff, x: 9.8, y: 3.8, z: -5, rx: 0.01, ry: -0.009 },
      { geo: diamondGeo, color: 0xf7d05b, x: -7.5, y: -3.2, z: -3, rx: 0.015, ry: 0.012 },
      { geo: diamondGeo, color: 0xf7d05b, x: 8.2, y: -2.8, z: -3, rx: -0.012, ry: 0.014 },
      { geo: ringGeo, color: 0xf7d05b, x: 0.5, y: 6.2, z: -6, rx: 0.006, ry: 0.008 },
    ];

    shapeSpecs.forEach((spec, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.7,
        transparent: true,
        opacity: 0.55,
      });
      const mesh = new THREE.Mesh(spec.geo, mat);
      mesh.position.set(spec.x, spec.y, spec.z);
      scene.add(mesh);
      floatingShapes.push({
        mesh,
        mat,
        baseY: spec.y,
        phase: i * 1.4,
        rx: spec.rx,
        ry: spec.ry,
      });
    });

    // Interaction listeners
    let mouseX = 0;
    let mouseY = 0;

    const handlePointerMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseX = x * 1.2;
      mouseY = y * 0.8;
    };

    const handlePointerClick = (e) => {
      const vec = new THREE.Vector3(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1,
        0.5
      );
      vec.unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z;
      const pos = camera.position.clone().add(dir.multiplyScalar(distance));
      triggerPartyBurst(pos.x, pos.y, -1);
    };

    window.addEventListener("mousemove", handlePointerMove);
    window.addEventListener("click", handlePointerClick);

    const handleResize = () => {
      if (!mount) return;
      width = mount.clientWidth || window.innerWidth;
      height = mount.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", handleResize);

    // Subtle periodic welcome bursts
    setTimeout(() => triggerPartyBurst(-4, 2, -2), 600);
    setTimeout(() => triggerPartyBurst(5, 3, -2), 1400);

    let animId;
    let lastAutoBurst = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (elapsed - lastAutoBurst > 3.2) {
        lastAutoBurst = elapsed;
        triggerPartyBurst((Math.random() - 0.5) * 18, Math.random() * 6 - 1, -3);
      }

      // Camera smooth parallax
      camera.position.x += (mouseX * 0.55 - camera.position.x) * 0.03;
      camera.position.y += (mouseY * 0.4 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      // Update ambient particles
      const posArr = ambientGeo.attributes.position.array;
      for (let i = 0; i < ambientCount; i++) {
        const vel = ambientVels[i];
        posArr[i * 3] += vel.vx + Math.sin(elapsed * vel.swaySpeed + i) * vel.swayAmp;
        posArr[i * 3 + 1] += vel.vy;
        if (posArr[i * 3 + 1] > 14) {
          posArr[i * 3 + 1] = -14;
          posArr[i * 3] = (Math.random() - 0.5) * 38;
        }
      }
      ambientGeo.attributes.position.needsUpdate = true;

      // Update floating party shapes
      floatingShapes.forEach((item) => {
        item.mesh.rotation.x += item.rx;
        item.mesh.rotation.y += item.ry;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.1 + item.phase) * 0.55;
      });

      // Update party bursts
      for (let b = bursts.length - 1; b >= 0; b--) {
        const burst = bursts[b];
        const bPos = burst.geo.attributes.position.array;
        for (let i = 0; i < burst.count; i++) {
          const v = burst.velocities[i];
          v.vx *= v.drag;
          v.vy *= v.drag;
          v.vz *= v.drag;
          v.vy += v.gravity;

          bPos[i * 3] += v.vx;
          bPos[i * 3 + 1] += v.vy;
          bPos[i * 3 + 2] += v.vz;
        }
        burst.geo.attributes.position.needsUpdate = true;
        burst.life -= burst.decay;
        burst.mat.opacity = Math.max(0, burst.life);
        burst.flash.intensity = Math.max(0, burst.life * 3.2);

        if (burst.life <= 0) {
          scene.remove(burst.points);
          scene.remove(burst.flash);
          burst.geo.dispose();
          burst.mat.dispose();
          bursts.splice(b, 1);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("click", handlePointerClick);
      window.removeEventListener("resize", handleResize);
      if (mount && renderer.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      ambientGeo.dispose();
      ambientMat.dispose();
      ringGeo.dispose();
      diamondGeo.dispose();
      floatingShapes.forEach((s) => s.mat.dispose());
      sparkTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={className}
      style={{
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}
