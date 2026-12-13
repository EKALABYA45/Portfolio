'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { portfolioData } from '@/data/portfolio';
import { TechOrbitIcon } from './TechOrbitIcons';
import {
  waveVertexShader,
  waveFragmentShader,
  ringVertexShader,
  ringFragmentShader,
  particleVertexShader,
  particleFragmentShader,
} from './shaders/waveShaders';
import styles from './Hero.module.scss';

const TEAL_COLOR = new THREE.Color('#2DD4BF');
const PURPLE_COLOR = new THREE.Color('#8B5CF6');

export default function HeroCanvas({ heroRef, photoAnchorRef, animStateRef }) {
  const backCanvasRef = useRef(null);
  const frontCanvasRef = useRef(null);
  const iconRefs = useRef([]);

  useEffect(() => {
    const heroEl = heroRef.current;
    const backCanvas = backCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    if (!heroEl || !backCanvas || !frontCanvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = heroEl.clientWidth || window.innerWidth;
    let height = heroEl.clientHeight || window.innerHeight;
    let isMobile = width < 1024;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    // Shared Camera
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 50);
    camera.position.set(0, 0, 9.5);

    // Scenes
    const backScene = new THREE.Scene();
    const frontScene = new THREE.Scene();

    // Renderers
    const backRenderer = new THREE.WebGLRenderer({
      canvas: backCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    backRenderer.setPixelRatio(pixelRatio);
    backRenderer.setSize(width, height, false);
    backRenderer.setClearColor(0x000000, 0);

    const frontRenderer = new THREE.WebGLRenderer({
      canvas: frontCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    frontRenderer.setPixelRatio(pixelRatio);
    frontRenderer.setSize(width, height, false);
    frontRenderer.setClearColor(0x000000, 0);

    // ---------------------------------------------------------
    // Layer 3: Custom GLSL Flowing Teal-Purple Wave (Back Scene)
    // ---------------------------------------------------------
    const waveGeometry = new THREE.PlaneGeometry(18, 9.5, isMobile ? 48 : 88, isMobile ? 32 : 52);
    const waveUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uOpacity: { value: 1 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uTealColor: { value: TEAL_COLOR.clone() },
      uPurpleColor: { value: PURPLE_COLOR.clone() },
    };
    const waveMaterial = new THREE.ShaderMaterial({
      vertexShader: waveVertexShader,
      fragmentShader: waveFragmentShader,
      uniforms: waveUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const waveMesh = new THREE.Mesh(waveGeometry, waveMaterial);
    waveMesh.position.set(0, -0.75, -1.6);
    waveMesh.rotation.x = -0.35;
    backScene.add(waveMesh);

    // ---------------------------------------------------------
    // Layer 4: Two Tilted 3D Orbit Rings (Split Back & Front)
    // ---------------------------------------------------------
    const ringAnchor = new THREE.Vector3(1.6, -0.25, 0);
    const ringGeometryA = new THREE.TorusGeometry(2.15, 0.017, 16, 140);
    const ringGeometryB = new THREE.TorusGeometry(2.55, 0.014, 16, 140);

    const makeRingMaterial = (side, colorA, colorB) =>
      new THREE.ShaderMaterial({
        vertexShader: ringVertexShader,
        fragmentShader: ringFragmentShader,
        uniforms: {
          uSide: { value: side },
          uAnchorZ: { value: 0 },
          uDrawProgress: { value: prefersReducedMotion ? 1 : 0 },
          uOpacity: { value: 1 },
          uTime: { value: 0 },
          uColorA: { value: colorA.clone() },
          uColorB: { value: colorB.clone() },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

    const ringAMatBack = makeRingMaterial(-1.0, TEAL_COLOR, PURPLE_COLOR);
    const ringAMatFront = makeRingMaterial(1.0, TEAL_COLOR, PURPLE_COLOR);
    const ringBMatBack = makeRingMaterial(-1.0, PURPLE_COLOR, TEAL_COLOR);
    const ringBMatFront = makeRingMaterial(1.0, PURPLE_COLOR, TEAL_COLOR);

    const ringABack = new THREE.Mesh(ringGeometryA, ringAMatBack);
    const ringAFront = new THREE.Mesh(ringGeometryA, ringAMatFront);
    const ringBBack = new THREE.Mesh(ringGeometryB, ringBMatBack);
    const ringBFront = new THREE.Mesh(ringGeometryB, ringBMatFront);

    // Tilted negative around X so the top arc passes BEHIND the head (z < 0)
    // and the lower arc sweeps IN FRONT of the chest/foreground (z > 0), never crossing the face.
    const ringTiltA = new THREE.Euler(-1.24, 0.24, -0.18);
    const ringTiltB = new THREE.Euler(-1.18, -0.32, 0.22);

    [ringABack, ringAFront].forEach((m) => {
      m.rotation.copy(ringTiltA);
      m.position.copy(ringAnchor);
    });
    [ringBBack, ringBFront].forEach((m) => {
      m.rotation.copy(ringTiltB);
      m.position.copy(ringAnchor);
    });

    backScene.add(ringABack);
    frontScene.add(ringAFront);
    backScene.add(ringBBack);
    frontScene.add(ringBFront);

    // ---------------------------------------------------------
    // Layer 6: Foreground Floating Particles (Front Scene)
    // ---------------------------------------------------------
    const particleCount = isMobile ? 24 : 64;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);
    const colorMixes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8.2;
      positions[i * 3 + 2] = 0.6 + Math.random() * 2.4;
      scales[i] = 0.65 + Math.random() * 1.45;
      phases[i] = Math.random() * Math.PI * 2;
      colorMixes[i] = Math.random();
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    particleGeo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMixes, 1));

    const particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uScroll: { value: 0 },
      uTealColor: { value: TEAL_COLOR.clone() },
      uPurpleColor: { value: PURPLE_COLOR.clone() },
    };

    const particleMaterial = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMaterial);
    frontScene.add(particles);

    // ---------------------------------------------------------
    // Anchor Synchronization (keeps rings centered on photo!)
    // ---------------------------------------------------------
    let baseRingScale = 1;
    const updateAnchorFromDom = () => {
      width = heroEl.clientWidth || window.innerWidth;
      height = heroEl.clientHeight || window.innerHeight;
      isMobile = width < 1024;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const nextRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      backRenderer.setPixelRatio(nextRatio);
      backRenderer.setSize(width, height, false);
      frontRenderer.setPixelRatio(nextRatio);
      frontRenderer.setSize(width, height, false);
      particleUniforms.uPixelRatio.value = nextRatio;

      // Toggle second ring visibility on mobile (1 ring on mobile, 2 on desktop)
      ringBBack.visible = !isMobile;
      ringBFront.visible = !isMobile;

      const heroRect = heroEl.getBoundingClientRect();
      const photoRect = photoAnchorRef.current?.getBoundingClientRect();

      if (photoRect && heroRect.width > 0 && heroRect.height > 0) {
        const centerX = photoRect.left + photoRect.width * 0.5 - heroRect.left;
        const centerY = photoRect.top + photoRect.height * 0.58 - heroRect.top;

        const ndcX = (centerX / heroRect.width) * 2 - 1;
        const ndcY = -(centerY / heroRect.height) * 2 + 1;

        const worldVec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
        const dir = worldVec.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        const worldPos = camera.position.clone().add(dir.multiplyScalar(distance));

        ringAnchor.set(worldPos.x, worldPos.y, 0);

        const targetPixelRadius = Math.min(photoRect.width * 0.48, isMobile ? 142 : 224);
        const worldHeightAtZ0 =
          2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const worldPerPixel = worldHeightAtZ0 / heroRect.height;
        baseRingScale = Math.max(0.42, (targetPixelRadius * worldPerPixel) / 2.15);
      } else {
        ringAnchor.set(isMobile ? 0 : 1.7, isMobile ? -1.1 : -0.2, 0);
        baseRingScale = isMobile ? 0.65 : 1.0;
      }
    };

    updateAnchorFromDom();
    window.addEventListener('resize', updateAnchorFromDom);

    // ---------------------------------------------------------
    // Animation Loop
    // ---------------------------------------------------------
    const clock = new THREE.Clock();
    const smoothMouse = new THREE.Vector2(0, 0);
    const tempVec = new THREE.Vector3();
    const orbitMatrixA = new THREE.Matrix4();
    const orbitMatrixB = new THREE.Matrix4();
    const tempQuat = new THREE.Quaternion();
    const tempScale = new THREE.Vector3();

    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);

      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const { mouse, scroll, ringDraw, waveOpacity } = animStateRef.current;

      // Mouse parallax disabled on mobile and reduced-motion
      const targetMouseX = isMobile || prefersReducedMotion ? 0 : mouse.x;
      const targetMouseY = isMobile || prefersReducedMotion ? 0 : mouse.y;
      smoothMouse.x += (targetMouseX - smoothMouse.x) * 0.06;
      smoothMouse.y += (targetMouseY - smoothMouse.y) * 0.06;

      // Subtle camera parallax
      camera.position.x = smoothMouse.x * 0.28;
      camera.position.y = smoothMouse.y * 0.18;
      camera.lookAt(0, 0, 0);

      // Update wave uniforms
      waveUniforms.uTime.value = elapsed;
      waveUniforms.uScroll.value = scroll;
      waveUniforms.uOpacity.value = waveOpacity;
      waveUniforms.uMouse.value.copy(smoothMouse);

      // Scroll expansion & fade for rings
      const scrollExpand = 1 + scroll * 0.58;
      const scrollRingFade = Math.max(0, 1 - scroll * 1.45);
      const currentRingScale = baseRingScale * scrollExpand;

      const anchorOffsetX = ringAnchor.x + smoothMouse.x * 0.16;
      const anchorOffsetY = ringAnchor.y + smoothMouse.y * 0.12 - scroll * 0.35;

      // Slowly precess ring spin
      const spinA = elapsed * 0.14;
      const spinB = -elapsed * 0.11;

      ringABack.position.set(anchorOffsetX, anchorOffsetY, 0);
      ringAFront.position.set(anchorOffsetX, anchorOffsetY, 0);
      ringABack.scale.setScalar(currentRingScale);
      ringAFront.scale.setScalar(currentRingScale);
      ringABack.rotation.set(ringTiltA.x, ringTiltA.y, ringTiltA.z + spinA);
      ringAFront.rotation.copy(ringABack.rotation);

      ringBBack.position.set(anchorOffsetX, anchorOffsetY, 0);
      ringBFront.position.set(anchorOffsetX, anchorOffsetY, 0);
      ringBBack.scale.setScalar(currentRingScale);
      ringBFront.scale.setScalar(currentRingScale);
      ringBBack.rotation.set(ringTiltB.x, ringTiltB.y, ringTiltB.z + spinB);
      ringBFront.rotation.copy(ringBBack.rotation);

      [ringAMatBack, ringAMatFront, ringBMatBack, ringBMatFront].forEach((mat) => {
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uDrawProgress.value = ringDraw;
        mat.uniforms.uOpacity.value = scrollRingFade;
      });

      // Particles
      particleUniforms.uTime.value = elapsed;
      particleUniforms.uScroll.value = scroll;
      particles.position.x = smoothMouse.x * 0.45;
      particles.position.y = smoothMouse.y * 0.28;

      // Update Orbiting Tech Icons (true 3D behind/in-front depth!)
      tempScale.setScalar(currentRingScale);
      tempQuat.setFromEuler(ringABack.rotation);
      orbitMatrixA.compose(ringABack.position, tempQuat, tempScale);

      tempQuat.setFromEuler(ringBBack.rotation);
      orbitMatrixB.compose(ringBBack.position, tempQuat, tempScale);

      const icons = portfolioData.heroTechOrbit;
      const totalIcons = icons.length;

      for (let i = 0; i < totalIcons; i++) {
        const el = iconRefs.current[i];
        if (!el) continue;

        const useRingB = !isMobile && i % 2 === 1;
        const radius = useRingB ? 2.55 : 2.15;
        const speed = useRingB ? -0.34 : 0.38;
        const angle = (i / totalIcons) * Math.PI * 2 + elapsed * speed;

        tempVec.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        tempVec.applyMatrix4(useRingB ? orbitMatrixB : orbitMatrixA);

        const relZ = tempVec.z;
        const projected = tempVec.clone().project(camera);
        const padX = isMobile ? 54 : 68;
        const rawX = (projected.x * 0.5 + 0.5) * width;
        const rawY = (-projected.y * 0.5 + 0.5) * height;
        const screenX = THREE.MathUtils.clamp(rawX, padX, Math.max(padX, width - padX));
        const screenY = THREE.MathUtils.clamp(rawY, 92, Math.max(92, height - 30));

        // Depth scale & opacity, multiplied by GSAP draw-in & scroll fade
        const depthNorm = THREE.MathUtils.clamp((relZ + 2.5) / 5.0, 0, 1);
        const iconScale = 0.8 + depthNorm * 0.28;
        const iconOpacity =
          ringDraw * scrollRingFade * (0.58 + depthNorm * 0.42);

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${iconScale.toFixed(3)})`;
        el.style.opacity = iconOpacity.toFixed(3);
        // z=2 sits behind photo (z=3); z=5 sits in front of photo (z=3) and frontCanvas (z=4)
        el.style.zIndex = relZ >= 0 ? '5' : '2';
      }

      backRenderer.render(backScene, camera);
      frontRenderer.render(frontScene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateAnchorFromDom);

      waveGeometry.dispose();
      waveMaterial.dispose();
      ringGeometryA.dispose();
      ringGeometryB.dispose();
      ringAMatBack.dispose();
      ringAMatFront.dispose();
      ringBMatBack.dispose();
      ringBMatFront.dispose();
      particleGeo.dispose();
      particleMaterial.dispose();

      backRenderer.dispose();
      frontRenderer.dispose();
    };
  }, [heroRef, photoAnchorRef, animStateRef]);

  return (
    <>
      <canvas ref={backCanvasRef} className={styles.backCanvas} aria-hidden="true" />
      <canvas ref={frontCanvasRef} className={styles.frontCanvas} aria-hidden="true" />
      {portfolioData.heroTechOrbit.map((tech, index) => (
        <div
          key={tech.id}
          ref={(el) => {
            iconRefs.current[index] = el;
          }}
          className={styles.orbitIcon}
          data-accent={tech.color === '#2DD4BF' ? 'teal' : 'purple'}
          aria-hidden="true"
          title={tech.label}
        >
          <TechOrbitIcon id={tech.id} />
          <span className={styles.orbitLabel}>{tech.label}</span>
        </div>
      ))}
    </>
  );
}
