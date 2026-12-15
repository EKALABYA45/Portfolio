'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  webStrandVertexShader,
  webStrandFragmentShader,
  tunnelLayerFragmentShader,
  volumetricRayVertexShader,
  volumetricRayFragmentShader,
  dustParticleVertexShader,
  dustParticleFragmentShader,
} from './shaders/breakWebShaders';
import styles from './Hero.module.scss';

const TEAL = new THREE.Color('#2DD4BF');
const PURPLE = new THREE.Color('#8B5CF6');
const CRIMSON = new THREE.Color('#E11D48');
const SILVER = new THREE.Color('#E2E8F0');

function detectLowPower(width) {
  if (typeof window === 'undefined') return true;
  const mobile = width < 1024;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  return mobile || coarse || cores <= 4 || memory <= 4;
}

function buildWebLayerGeometry({ spokes, rings, maxRadius, zPlane = 0, sagStrength = 0.06, addEcho = false }) {
  const coords = [];
  const radii = [];
  const depthLayers = [];

  const appendRingSet = (sp, rg, radMax, zOff, depthTag) => {
    const spokeSteps = rg * 2;
    for (let s = 0; s < sp; s++) {
      const baseA = (s / sp) * Math.PI * 2 + depthTag * 0.21;
      const wobble = Math.sin(s * 1.75 + depthTag) * 0.03;
      for (let r = 0; r < spokeSteps; r++) {
        const t0 = r / spokeSteps;
        const t1 = (r + 1) / spokeSteps;
        const r0 = t0 * radMax;
        const r1 = t1 * radMax;
        const a0 = baseA + wobble * t0;
        const a1 = baseA + wobble * t1;

        coords.push(
          Math.cos(a0) * r0,
          Math.sin(a0) * r0,
          zOff,
          Math.cos(a1) * r1,
          Math.sin(a1) * r1,
          zOff
        );
        radii.push(t0, t1);
        depthLayers.push(depthTag, depthTag);
      }
    }

    const subSegs = 3;
    for (let ring = 1; ring <= rg; ring++) {
      const t = ring / rg;
      const rad = (0.09 + Math.pow(t, 1.06) * 0.91) * radMax;
      for (let s = 0; s < sp; s++) {
        const aStart = (s / sp) * Math.PI * 2 + depthTag * 0.21;
        const aEnd = ((s + 1) / sp) * Math.PI * 2 + depthTag * 0.21;
        for (let sub = 0; sub < subSegs; sub++) {
          const u0 = sub / subSegs;
          const u1 = (sub + 1) / subSegs;
          const ang0 = THREE.MathUtils.lerp(aStart, aEnd, u0);
          const ang1 = THREE.MathUtils.lerp(aStart, aEnd, u1);
          const sag0 = 1 - Math.sin(u0 * Math.PI) * sagStrength;
          const sag1 = 1 - Math.sin(u1 * Math.PI) * sagStrength;

          coords.push(
            Math.cos(ang0) * rad * sag0,
            Math.sin(ang0) * rad * sag0,
            zOff,
            Math.cos(ang1) * rad * sag1,
            Math.sin(ang1) * rad * sag1,
            zOff
          );
          radii.push(t, t);
          depthLayers.push(depthTag, depthTag);
        }
      }
    }
  };

  appendRingSet(spokes, rings, maxRadius, zPlane, 0);
  if (addEcho) {
    appendRingSet(Math.max(8, Math.floor(spokes * 0.65)), Math.max(4, rings - 3), maxRadius * 1.15, zPlane - 1.8, 1);
  }

  const count = coords.length / 3;
  const positions = new Float32Array(coords);
  const restPositions = new Float32Array(coords);
  const velocities = new Float32Array(coords.length);
  const stress = new Float32Array(count);

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const stressAttr = new THREE.BufferAttribute(stress, 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('aRadiusNorm', new THREE.BufferAttribute(new Float32Array(radii), 1));
  geometry.setAttribute('aStress', stressAttr);
  geometry.setAttribute('aDepthLayer', new THREE.BufferAttribute(new Float32Array(depthLayers), 1));

  const segCount = count / 2;
  return {
    geometry,
    posAttr,
    stressAttr,
    positions,
    restPositions,
    velocities,
    stress,
    segVel: new Float32Array(segCount * 3),
    segSpin: new Float32Array(segCount),
    segCount,
  };
}

function buildDetailedSpider() {
  const root = new THREE.Group();
  const disposables = [];

  const obsidianMat = new THREE.MeshBasicMaterial({ color: '#141522' });
  const armorMat = new THREE.MeshBasicMaterial({ color: '#1d1f33' });
  const tealEyeMat = new THREE.MeshBasicMaterial({ color: '#2DD4BF' });
  const crimsonMarkMat = new THREE.MeshBasicMaterial({ color: '#E11D48' });
  const purpleJointMat = new THREE.MeshBasicMaterial({ color: '#8B5CF6' });
  const femurMat = new THREE.MeshBasicMaterial({ color: '#202338' });
  disposables.push(obsidianMat, armorMat, tealEyeMat, crimsonMarkMat, purpleJointMat, femurMat);

  // Tapered abdomen (top when head hangs downward)
  const abdomenGeo = new THREE.SphereGeometry(0.16, 16, 14);
  abdomenGeo.scale(0.88, 1.32, 0.78);
  const abdomen = new THREE.Mesh(abdomenGeo, obsidianMat);
  abdomen.position.set(0, 0.14, 0);
  root.add(abdomen);
  disposables.push(abdomenGeo);

  // Subtle dorsal geometric crimson mark (non-copyrighted diamond motif)
  const markGeo = new THREE.OctahedronGeometry(0.065, 0);
  markGeo.scale(0.85, 1.4, 0.4);
  const mark = new THREE.Mesh(markGeo, crimsonMarkMat);
  mark.position.set(0, 0.145, 0.1);
  root.add(mark);
  disposables.push(markGeo);

  // Cephalothorax
  const thoraxGeo = new THREE.SphereGeometry(0.095, 14, 12);
  thoraxGeo.scale(0.95, 1.08, 0.85);
  const thorax = new THREE.Mesh(thoraxGeo, armorMat);
  thorax.position.set(0, -0.095, 0.015);
  root.add(thorax);
  disposables.push(thoraxGeo);

  // Four glowing stylized eyes
  const bigEyeGeo = new THREE.SphereGeometry(0.02, 8, 8);
  const smallEyeGeo = new THREE.SphereGeometry(0.012, 8, 8);
  const eyePositions = [
    [-0.036, -0.145, 0.082, bigEyeGeo],
    [0.036, -0.145, 0.082, bigEyeGeo],
    [-0.06, -0.12, 0.072, smallEyeGeo],
    [0.06, -0.12, 0.072, smallEyeGeo],
  ];
  for (const [ex, ey, ez, geo] of eyePositions) {
    const eye = new THREE.Mesh(geo, tealEyeMat);
    eye.position.set(ex, ey, ez);
    root.add(eye);
  }
  disposables.push(bigEyeGeo, smallEyeGeo);

  // 8 jointed articulated legs (hip -> femur -> knee -> tibia -> claw tip)
  const femurGeo = new THREE.CylinderGeometry(0.013, 0.01, 0.22, 6);
  const tibiaGeo = new THREE.CylinderGeometry(0.0095, 0.005, 0.26, 6);
  const kneeGeo = new THREE.SphereGeometry(0.014, 8, 8);
  const tipGeo = new THREE.SphereGeometry(0.008, 6, 6);
  disposables.push(femurGeo, tibiaGeo, kneeGeo, tipGeo);

  const legJoints = [];
  const spreadAngles = [-0.62, -0.22, 0.2, 0.62];

  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 4; i++) {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.062, -0.04 + (i - 1.5) * 0.042, 0.01);

      const femurGroup = new THREE.Group();
      const femur = new THREE.Mesh(femurGeo, femurMat);
      femur.position.set(side * 0.095, 0.052, 0.025);
      femur.rotation.z = -side * 1.08;
      femurGroup.add(femur);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(side * 0.19, 0.104, 0.05);

      const kneeBall = new THREE.Mesh(kneeGeo, purpleJointMat);
      kneePivot.add(kneeBall);

      const tibia = new THREE.Mesh(tibiaGeo, i % 2 === 0 ? obsidianMat : femurMat);
      tibia.position.set(side * 0.068, -0.11, 0.018);
      tibia.rotation.z = side * 0.56;
      kneePivot.add(tibia);

      const clawTip = new THREE.Mesh(tipGeo, tealEyeMat);
      clawTip.position.set(side * 0.132, -0.225, 0.032);
      kneePivot.add(clawTip);

      femurGroup.add(kneePivot);
      femurGroup.rotation.y = side * spreadAngles[i] * 0.58;
      hipPivot.add(femurGroup);
      root.add(hipPivot);

      legJoints.push({
        hipPivot,
        kneePivot,
        side,
        index: i,
        baseHipZ: (i - 1.5) * 0.16 * side,
      });
    }
  }

  return { root, legJoints, disposables };
}

export default function HeroCanvas({
  heroRef,
  stage,
  onCenterHoverChange,
  onSpiderPull,
  shatterRef,
  spiderPullTriggerRef,
  animStateRef,
  onWebGLFail,
}) {
  const canvasRef = useRef(null);
  const stageRef = useRef(stage);
  stageRef.current = stage;

  useEffect(() => {
    const heroEl = heroRef.current;
    const canvas = canvasRef.current;
    if (!heroEl || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLFail?.();
      return;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      onWebGLFail?.();
      return;
    }

    let width = window.innerWidth || heroEl.clientWidth || 1280;
    let height = window.innerHeight || heroEl.clientHeight || 800;
    let isLowPower = detectLowPower(width);
    const getCappedRatio = () => Math.min(window.devicePixelRatio || 1, 1.5);
    let pixelRatio = getCappedRatio();

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
    camera.position.set(0, 0, 9.5);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#0b0b0f', 0.055);
    const disposables = [];

    const screenToWorldAtZ = (sx, sy, targetZ = 0) => {
      const ndcX = (sx / width) * 2 - 1;
      const ndcY = -(sy / height) * 2 + 1;
      const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const dist = (targetZ - camera.position.z) / dir.z;
      return camera.position.clone().add(dir.multiplyScalar(dist));
    };

    const getVisibleBoundsAtZ0 = () => {
      const vH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const vW = vH * camera.aspect;
      return { vW, vH };
    };

    // ---------------------------------------------------------
    // 1) WEB INTRO SCENE (Stage 1 & Shatter)
    // ---------------------------------------------------------
    const { vW: initW, vH: initH } = getVisibleBoundsAtZ0();
    const introWeb = buildWebLayerGeometry({
      spokes: isLowPower ? 14 : 22,
      rings: isLowPower ? 7 : 10,
      maxRadius: Math.hypot(initW, initH) * 0.62,
      zPlane: 0,
      sagStrength: 0.07,
      addEcho: true,
    });
    const introUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uCenterGlow: { value: 0 },
      uTealColor: { value: TEAL.clone() },
      uPurpleColor: { value: PURPLE.clone() },
      uCrimsonColor: { value: CRIMSON.clone() },
      uSilverColor: { value: SILVER.clone() },
    };
    const introMaterial = new THREE.ShaderMaterial({
      vertexShader: webStrandVertexShader,
      fragmentShader: webStrandFragmentShader,
      uniforms: introUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const introWebMesh = new THREE.LineSegments(introWeb.geometry, introMaterial);
    scene.add(introWebMesh);
    disposables.push(introWeb.geometry, introMaterial);

    // ---------------------------------------------------------
    // 2) HERO WEB TUNNEL (5-6 depth layers + volumetric rays)
    // ---------------------------------------------------------
    const tunnelGroup = new THREE.Group();
    scene.add(tunnelGroup);
    const tunnelCount = isLowPower ? 3 : 6;
    const tunnelLayers = [];

    for (let l = 0; l < tunnelCount; l++) {
      const zDepth = -1.2 - l * 2.35;
      const layerGeo = buildWebLayerGeometry({
        spokes: isLowPower ? 10 : 14,
        rings: isLowPower ? 5 : 7,
        maxRadius: 4.8 + l * 0.95,
        zPlane: 0,
        sagStrength: 0.055,
        addEcho: false,
      });
      const layerUniforms = {
        uTime: { value: 0 },
        uLayerOpacity: { value: 1 },
        uLayerIndex: { value: l },
        uTealColor: { value: TEAL.clone() },
        uPurpleColor: { value: PURPLE.clone() },
        uCrimsonColor: { value: CRIMSON.clone() },
        uSilverColor: { value: SILVER.clone() },
      };
      const layerMat = new THREE.ShaderMaterial({
        vertexShader: webStrandVertexShader,
        fragmentShader: tunnelLayerFragmentShader,
        uniforms: layerUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.LineSegments(layerGeo.geometry, layerMat);
      mesh.position.set(isLowPower ? 0 : 0.75, 0.05, zDepth);
      mesh.rotation.z = l * 0.19;
      tunnelGroup.add(mesh);
      tunnelLayers.push({ mesh, data: layerGeo, uniforms: layerUniforms, zDepth, baseZ: zDepth });
      disposables.push(layerGeo.geometry, layerMat);
    }

    // Volumetric light rays fanning through the tunnel
    const rayPlanes = [];
    const rayCount = isLowPower ? 2 : 4;
    for (let r = 0; r < rayCount; r++) {
      const rayGeo = new THREE.PlaneGeometry(3.4, 11.5);
      const rayUniforms = {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uTealColor: { value: TEAL.clone() },
        uPurpleColor: { value: PURPLE.clone() },
        uCrimsonColor: { value: CRIMSON.clone() },
      };
      const rayMat = new THREE.ShaderMaterial({
        vertexShader: volumetricRayVertexShader,
        fragmentShader: volumetricRayFragmentShader,
        uniforms: rayUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const rayMesh = new THREE.Mesh(rayGeo, rayMat);
      rayMesh.position.set(-1.5 + r * 2.1, 2.4, -3.0 - r * 2.2);
      rayMesh.rotation.z = -0.35 + r * 0.26;
      tunnelGroup.add(rayMesh);
      rayPlanes.push({ mesh: rayMesh, uniforms: rayUniforms });
      disposables.push(rayGeo, rayMat);
    }

    // ---------------------------------------------------------
    // 3) DETAILED 3D SPIDER DESCENDING ON SILK THREAD
    // ---------------------------------------------------------
    const spiderRig = new THREE.Group();
    const { root: spiderRoot, legJoints, disposables: spiderDisp } = buildDetailedSpider();
    disposables.push(...spiderDisp);

    const threadPositions = new Float32Array([0, 0, 0, 0, -1.6, 0]);
    const threadGeo = new THREE.BufferGeometry();
    const threadPosAttr = new THREE.BufferAttribute(threadPositions, 3).setUsage(THREE.DynamicDrawUsage);
    threadGeo.setAttribute('position', threadPosAttr);
    const threadMat = new THREE.LineBasicMaterial({
      color: '#b5f5ec',
      transparent: true,
      opacity: 0.72,
    });
    const silkLine = new THREE.Line(threadGeo, threadMat);
    disposables.push(threadGeo, threadMat);

    spiderRig.add(silkLine, spiderRoot);
    scene.add(spiderRig);

    let spiderPullState = 0; // 0 = hanging down, >0 = pulled up then drops back
    const webCenterX = isLowPower ? 0 : 0.75;
    const webCenterY = 0.05;
    const spiderAnchor = new THREE.Vector3(webCenterX, webCenterY, -1.15);
    const updateSpiderAnchor = () => {
      spiderAnchor.set(isLowPower ? 0 : 0.75, 0.05, -1.15);
      spiderRig.scale.setScalar(isLowPower ? 0.85 : 1.12);
    };
    updateSpiderAnchor();

    spiderPullTriggerRef.current = () => {
      spiderPullState = 1.0;
    };

    // ---------------------------------------------------------
    // 4) SCATTER & RETURN DUST PARTICLES
    // ---------------------------------------------------------
    const dustCount = isLowPower ? 28 : 84;
    const dustHome = new Float32Array(dustCount * 3);
    const dustPos = new Float32Array(dustCount * 3);
    const dustVel = new Float32Array(dustCount * 3);
    const dustScales = new Float32Array(dustCount);
    const dustPhases = new Float32Array(dustCount);
    const dustColors = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const rx = (Math.random() - 0.35) * 11.5;
      const ry = (Math.random() - 0.5) * 7.2;
      const rz = -0.5 + Math.random() * 2.5;
      dustHome[i * 3] = rx;
      dustHome[i * 3 + 1] = ry;
      dustHome[i * 3 + 2] = rz;
      dustPos[i * 3] = rx;
      dustPos[i * 3 + 1] = ry;
      dustPos[i * 3 + 2] = rz;
      dustScales[i] = 0.75 + Math.random() * 1.45;
      dustPhases[i] = Math.random() * Math.PI * 2;
      dustColors[i] = Math.random();
    }

    const dustGeo = new THREE.BufferGeometry();
    const dustPosAttr = new THREE.BufferAttribute(dustPos, 3).setUsage(THREE.DynamicDrawUsage);
    dustGeo.setAttribute('position', dustPosAttr);
    dustGeo.setAttribute('aScale', new THREE.BufferAttribute(dustScales, 1));
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhases, 1));
    dustGeo.setAttribute('aColorMix', new THREE.BufferAttribute(dustColors, 1));

    const dustUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScroll: { value: 0 },
      uOpacity: { value: 0 },
      uTealColor: { value: TEAL.clone() },
      uPurpleColor: { value: PURPLE.clone() },
      uCrimsonColor: { value: CRIMSON.clone() },
      uSilverColor: { value: SILVER.clone() },
    };
    const dustMat = new THREE.ShaderMaterial({
      vertexShader: dustParticleVertexShader,
      fragmentShader: dustParticleFragmentShader,
      uniforms: dustUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);
    disposables.push(dustGeo, dustMat);

    // ---------------------------------------------------------
    // Shatter & Reset Triggers
    // ---------------------------------------------------------
    let cameraShake = 0;
    let shatterTime = 0;

    shatterRef.current = {
      shatterAt: (clientX, clientY) => {
        const impact = screenToWorldAtZ(clientX, clientY, 0);
        const { positions, segVel, segSpin, segCount } = introWeb;
        for (let s = 0; s < segCount; s++) {
          const i0 = s * 6;
          const i1 = i0 + 3;
          const mx = (positions[i0] + positions[i1]) * 0.5;
          const my = (positions[i0 + 1] + positions[i1 + 1]) * 0.5;
          const dx = mx - impact.x;
          const dy = my - impact.y;
          const dist = Math.max(0.15, Math.hypot(dx, dy));
          const speed = 6.2 / (0.6 + dist * 0.45) + Math.random() * 3.5;

          segVel[s * 3] = (dx / dist) * speed + (Math.random() - 0.5) * 2.0;
          segVel[s * 3 + 1] = (dy / dist) * speed + (Math.random() - 0.5) * 2.0;
          segVel[s * 3 + 2] = 5.5 + Math.random() * 8.0;
          segSpin[s] = (Math.random() - 0.5) * 4.8;
        }
        cameraShake = 0.28;
        shatterTime = 0;
      },
      resetIntro: () => {
        introWeb.positions.set(introWeb.restPositions);
        introWeb.velocities.fill(0);
        introWeb.stress.fill(0);
        introWeb.posAttr.needsUpdate = true;
        introWeb.stressAttr.needsUpdate = true;
        introUniforms.uOpacity.value = 1;
        introWebMesh.visible = true;
        cameraShake = 0;
      },
    };

    // ---------------------------------------------------------
    // Pointer Tracking (Web stretch, center-80px glow, Spider look/click)
    // ---------------------------------------------------------
    const pointerWorld = new THREE.Vector3(999, 999, 0);
    const pointerNdc = new THREE.Vector2(0, 0);
    let pointerActive = false;
    let lastCenterHover = false;

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      pointerWorld.copy(screenToWorldAtZ(sx, sy, 0));
      pointerNdc.set((sx / width) * 2 - 1, -(sy / height) * 2 + 1);
      pointerActive = true;

      if (stageRef.current === 'intro') {
        const distCenterPx = Math.hypot(sx - width * 0.5, sy - height * 0.5);
        const insideCenter = distCenterPx <= 80;
        if (insideCenter !== lastCenterHover) {
          lastCenterHover = insideCenter;
          onCenterHoverChange?.(insideCenter);
        }
      }
    };

    const handlePointerMove = (e) => updatePointer(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      if (e.touches?.[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handlePointerLeave = () => {
      pointerActive = false;
      if (lastCenterHover) {
        lastCenterHover = false;
        onCenterHoverChange?.(false);
      }
    };

    const handleHeroClick = (e) => {
      if (stageRef.current !== 'tunnel') return;
      // Project current 3D spider to screen coordinates; if clicked near spider, pull up!
      const spiderWorld = new THREE.Vector3();
      spiderRoot.getWorldPosition(spiderWorld);
      const proj = spiderWorld.project(camera);
      const sx = (proj.x * 0.5 + 0.5) * width;
      const sy = (-proj.y * 0.5 + 0.5) * height;
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      if (Math.hypot(clickX - sx, clickY - sy) <= 72) {
        spiderPullState = 1.0;
        onSpiderPull?.();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    heroEl.addEventListener('click', handleHeroClick);

    const handleResize = () => {
      width = window.innerWidth || heroEl.clientWidth || 1280;
      height = window.innerHeight || heroEl.clientHeight || 800;
      isLowPower = detectLowPower(width);
      pixelRatio = getCappedRatio();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      dustUniforms.uPixelRatio.value = pixelRatio;
      updateSpiderAnchor();
    };
    window.addEventListener('resize', handleResize);

    // ---------------------------------------------------------
    // Render Loop + Off-Screen / Tab Pause
    // ---------------------------------------------------------
    const smoothMouse = new THREE.Vector2(0, 0);
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      if (!isHeroVisible || !isTabVisible) {
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      elapsed += dt;

      const curStage = stageRef.current;
      const { mouse, scroll, introOpacity, tunnelOpacity, spiderDrop } = animStateRef.current;

      const targetMX = isLowPower ? 0 : mouse.x;
      const targetMY = isLowPower ? 0 : mouse.y;
      smoothMouse.x += (targetMX - smoothMouse.x) * 0.07;
      smoothMouse.y += (targetMY - smoothMouse.y) * 0.07;

      // Camera shake + scroll flight forward into the Web Tunnel
      let shakeX = 0;
      let shakeY = 0;
      if (cameraShake > 0.002) {
        shakeX = (Math.random() - 0.5) * cameraShake;
        shakeY = (Math.random() - 0.5) * cameraShake;
        cameraShake *= Math.exp(-9.5 * dt);
      }

      const tunnelFlightZ = curStage === 'tunnel' ? scroll * 8.6 : 0;
      camera.position.x = smoothMouse.x * 0.34 + shakeX;
      camera.position.y = smoothMouse.y * 0.2 + shakeY;
      camera.position.z = 9.5 - tunnelFlightZ;
      camera.lookAt(smoothMouse.x * 0.08, smoothMouse.y * 0.05, camera.position.z - 10);

      // ----- Stage: Intro Elastic Web & Shatter -----
      if (curStage === 'intro') {
        introWebMesh.visible = true;
        introUniforms.uTime.value = elapsed;
        introUniforms.uOpacity.value = 1;
        introUniforms.uCenterGlow.value += ((lastCenterHover ? 1.0 : 0.0) - introUniforms.uCenterGlow.value) * 0.14;

        const { positions, restPositions, velocities, stress, posAttr, stressAttr } = introWeb;
        const springK = 46.0;
        const damping = Math.exp(-6.8 * dt);

        for (let v = 0; v < stress.length; v++) {
          const i = v * 3;
          const rx = restPositions[i];
          const ry = restPositions[i + 1];
          const rz = restPositions[i + 2];

          let px = positions[i];
          let py = positions[i + 1];
          let pz = positions[i + 2];
          let targetStress = 0;

          if (pointerActive) {
            const dx = px - pointerWorld.x;
            const dy = py - pointerWorld.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.75) {
              const pull = Math.pow(1 - dist / 2.75, 1.85);
              const pullForce = pull * 28.0 * dt;
              if (dist > 0.01) {
                velocities[i] -= (dx / dist) * pullForce * 0.45;
                velocities[i + 1] -= (dy / dist) * pullForce * 0.45;
              }
              velocities[i + 2] += pull * 16.0 * dt;
              targetStress = pull;
            }
          }

          velocities[i] += (rx - px) * springK * dt;
          velocities[i + 1] += (ry - py) * springK * dt;
          velocities[i + 2] += (rz - pz) * springK * dt;
          velocities[i] *= damping;
          velocities[i + 1] *= damping;
          velocities[i + 2] *= damping;

          positions[i] = px + velocities[i] * dt;
          positions[i + 1] = py + velocities[i + 1] * dt;
          positions[i + 2] = pz + velocities[i + 2] * dt;

          const disp = Math.hypot(positions[i] - rx, positions[i + 1] - ry, positions[i + 2] - rz);
          stress[v] += (Math.max(targetStress, disp * 0.9) - stress[v]) * 0.22;
        }
        posAttr.needsUpdate = true;
        stressAttr.needsUpdate = true;
      } else if (curStage === 'shattering' || introOpacity > 0.01) {
        shatterTime += dt;
        introWebMesh.visible = true;
        introUniforms.uTime.value = elapsed;
        introUniforms.uOpacity.value = introOpacity;

        const { positions, stress, segVel, segSpin, segCount, posAttr, stressAttr } = introWeb;
        for (let s = 0; s < segCount; s++) {
          const i0 = s * 6;
          const i1 = i0 + 3;
          segVel[s * 3 + 1] -= 3.2 * dt;

          const mx = (positions[i0] + positions[i1]) * 0.5 + segVel[s * 3] * dt;
          const my = (positions[i0 + 1] + positions[i1 + 1]) * 0.5 + segVel[s * 3 + 1] * dt;
          const mz = (positions[i0 + 2] + positions[i1 + 2]) * 0.5 + segVel[s * 3 + 2] * dt;

          const hx = (positions[i0] - positions[i1]) * 0.5;
          const hy = (positions[i0 + 1] - positions[i1 + 1]) * 0.5;
          const rot = segSpin[s] * dt;
          const cs = Math.cos(rot);
          const sn = Math.sin(rot);
          const rx = hx * cs - hy * sn;
          const ry = hx * sn + hy * cs;

          positions[i0] = mx + rx;
          positions[i0 + 1] = my + ry;
          positions[i0 + 2] = mz;
          positions[i1] = mx - rx;
          positions[i1 + 1] = my - ry;
          positions[i1 + 2] = mz;

          const val = Math.max(0.2, 1.0 - shatterTime * 1.4);
          stress[s * 2] = val;
          stress[s * 2 + 1] = val;
        }
        posAttr.needsUpdate = true;
        stressAttr.needsUpdate = true;
      } else {
        introWebMesh.visible = false;
      }

      // ----- Stage: Hero Web Tunnel + Spider + Dust -----
      if (tunnelOpacity > 0.01) {
        tunnelGroup.visible = true;
        spiderRig.visible = spiderDrop > 0.04;
        dustPoints.visible = true;

        tunnelGroup.position.x = smoothMouse.x * 0.25;
        tunnelGroup.position.y = smoothMouse.y * 0.14;

        // Fade web tunnel layers sequentially as camera flies forward on scroll
        for (let l = 0; l < tunnelLayers.length; l++) {
          const layer = tunnelLayers[l];
          const passThreshold = l / Math.max(1, tunnelLayers.length);
          const scrollLayerFade = THREE.MathUtils.clamp(
            1 - Math.max(0, scroll - passThreshold * 0.68) * 2.2,
            0,
            1
          );
          layer.uniforms.uTime.value = elapsed;
          layer.uniforms.uLayerOpacity.value = tunnelOpacity * scrollLayerFade;
          layer.mesh.rotation.z = l * 0.19 + Math.sin(elapsed * 0.28 + l) * 0.03;
        }

        for (const ray of rayPlanes) {
          ray.uniforms.uTime.value = elapsed;
          ray.uniforms.uOpacity.value = tunnelOpacity * Math.max(0, 1 - scroll * 1.15);
        }

        // Update Detailed 3D Spider (anchored at exact web center point, hangs & sways downward only)
        if (spiderPullState > 0) {
          spiderPullState = Math.max(0, spiderPullState - dt * 0.72);
        }
        const pullWave = Math.sin(spiderPullState * Math.PI);
        const maxThreadDrop = isLowPower ? 0.95 : 1.38;
        const currentDrop =
          THREE.MathUtils.lerp(0.18, maxThreadDrop, spiderDrop) *
          (1 - pullWave * 0.8) *
          Math.max(0.15, 1 - scroll * 1.15);

        const swing = Math.sin(elapsed * 1.25) * 0.08 + smoothMouse.x * 0.05;
        spiderRig.position.set(
          spiderAnchor.x + tunnelGroup.position.x,
          spiderAnchor.y + tunnelGroup.position.y,
          spiderAnchor.z
        );

        const hangX = Math.sin(swing) * currentDrop;
        const hangY = -Math.cos(swing) * currentDrop;
        spiderRoot.position.set(hangX, hangY, 0);
        spiderRoot.rotation.z = swing;

        // Turn gently toward cursor
        const lookYaw = THREE.MathUtils.clamp((pointerNdc.x - 0.1) * 0.65, -0.55, 0.55);
        const lookPitch = THREE.MathUtils.clamp(pointerNdc.y * 0.25, -0.25, 0.25);
        spiderRoot.rotation.y += (lookYaw - spiderRoot.rotation.y) * 0.08;
        spiderRoot.rotation.x += (lookPitch - spiderRoot.rotation.x) * 0.08;

        // Articulated leg motion (faster when pulling up or descending)
        const legSpeed = spiderPullState > 0 ? 14.0 : 2.1;
        for (const lj of legJoints) {
          const phase = elapsed * legSpeed + lj.index * 1.35 + (lj.side > 0 ? Math.PI : 0);
          const stride = Math.sin(phase);
          lj.hipPivot.rotation.z = lj.baseHipZ + stride * (spiderPullState > 0 ? 0.28 : 0.11);
          lj.kneePivot.rotation.z = -lj.side * Math.abs(stride) * 0.18;
        }

        // Thread starts strictly at web center (0, 0, 0) and terminates at spider body (never above center)
        threadPositions[0] = 0;
        threadPositions[1] = 0;
        threadPositions[2] = 0;
        threadPositions[3] = hangX;
        threadPositions[4] = Math.min(-0.04, hangY + 0.12);
        threadPositions[5] = 0;
        threadPosAttr.needsUpdate = true;
        threadMat.opacity = 0.72 * tunnelOpacity * Math.max(0, 1 - scroll * 1.1);

        // Dust particles scatter from cursor and spring back
        dustUniforms.uTime.value = elapsed;
        dustUniforms.uScroll.value = scroll;
        dustUniforms.uOpacity.value = tunnelOpacity;

        for (let i = 0; i < dustCount; i++) {
          const idx = i * 3;
          if (pointerActive) {
            const dx = dustPos[idx] - pointerWorld.x;
            const dy = dustPos[idx + 1] - pointerWorld.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2.0 && dist > 0.01) {
              const push = Math.pow(1 - dist / 2.0, 1.8) * 18.0 * dt;
              dustVel[idx] += (dx / dist) * push;
              dustVel[idx + 1] += (dy / dist) * push;
            }
          }
          dustVel[idx] += (dustHome[idx] - dustPos[idx]) * 14.0 * dt;
          dustVel[idx + 1] += (dustHome[idx + 1] - dustPos[idx + 1]) * 14.0 * dt;
          const damp = Math.exp(-5.2 * dt);
          dustVel[idx] *= damp;
          dustVel[idx + 1] *= damp;
          dustPos[idx] += dustVel[idx] * dt;
          dustPos[idx + 1] += dustVel[idx + 1] * dt;
        }
        dustPosAttr.needsUpdate = true;
        dustPoints.position.x = smoothMouse.x * 0.48;
        dustPoints.position.y = smoothMouse.y * 0.28;
      } else {
        tunnelGroup.visible = false;
        spiderRig.visible = false;
        dustPoints.visible = false;
      }

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && isHeroVisible && isTabVisible) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
        if (isHeroVisible && isTabVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 }
    );
    observer.observe(heroEl);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isHeroVisible && isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      heroEl.removeEventListener('click', handleHeroClick);
      disposables.forEach((d) => d?.dispose?.());
      renderer.dispose();
    };
  }, [heroRef, onCenterHoverChange, onSpiderPull, shatterRef, spiderPullTriggerRef, animStateRef, onWebGLFail]);

  const isFullscreenIntro = stage === 'intro' || stage === 'shattering';

  return (
    <canvas
      ref={canvasRef}
      className={isFullscreenIntro ? styles.introCanvas : styles.tunnelCanvas}
      aria-hidden="true"
    />
  );
}
