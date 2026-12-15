export const webStrandVertexShader = /* glsl */ `
  attribute float aRadiusNorm;
  attribute float aStress;
  attribute float aDepthLayer;

  varying float vRadiusNorm;
  varying float vStress;
  varying float vDepthLayer;

  void main() {
    vRadiusNorm = aRadiusNorm;
    vStress = aStress;
    vDepthLayer = aDepthLayer;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const webStrandFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uCenterGlow;
  uniform vec3 uTealColor;
  uniform vec3 uPurpleColor;
  uniform vec3 uCrimsonColor;
  uniform vec3 uSilverColor;

  varying float vRadiusNorm;
  varying float vStress;
  varying float vDepthLayer;

  void main() {
    float wave = 0.5 + 0.5 * sin(vRadiusNorm * 10.0 - uTime * 2.1 + vDepthLayer * 1.7);
    vec3 baseColor = mix(uTealColor, uPurpleColor, clamp(vRadiusNorm * 0.85 + wave * 0.18, 0.0, 1.0));

    // Faint crimson core tint + silver stress surge
    float crimsonCore = smoothstep(0.28, 0.0, vRadiusNorm) * 0.34;
    baseColor = mix(baseColor, uCrimsonColor, crimsonCore);

    float centerHot = smoothstep(0.22, 0.0, vRadiusNorm) * uCenterGlow;
    float stressGlow = clamp(vStress * 1.5 + centerHot, 0.0, 1.0);
    vec3 color = mix(baseColor, uSilverColor, clamp(stressGlow * 0.78, 0.0, 0.92));

    float edgeFade = smoothstep(1.06, 0.7, vRadiusNorm);
    float depthFade = vDepthLayer > 0.5 ? 0.3 : 0.76;
    float alpha = (depthFade + stressGlow * 0.45 + wave * 0.1) * edgeFade * uOpacity;

    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`;

export const tunnelLayerFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uLayerOpacity;
  uniform float uLayerIndex;
  uniform vec3 uTealColor;
  uniform vec3 uPurpleColor;
  uniform vec3 uCrimsonColor;
  uniform vec3 uSilverColor;

  varying float vRadiusNorm;
  varying float vStress;
  varying float vDepthLayer;

  void main() {
    float pulse = 0.5 + 0.5 * sin(vRadiusNorm * 9.0 - uTime * 1.6 + uLayerIndex * 1.15);
    vec3 toneA = mod(uLayerIndex, 2.0) < 0.5 ? uTealColor : uPurpleColor;
    vec3 toneB = mod(uLayerIndex, 2.0) < 0.5 ? uPurpleColor : uTealColor;

    vec3 color = mix(toneA, toneB, clamp(vRadiusNorm * 0.85 + pulse * 0.15, 0.0, 1.0));
    if (mod(uLayerIndex, 3.0) > 1.5) {
      color = mix(color, uCrimsonColor, 0.24 * (1.0 - vRadiusNorm));
    }
    color = mix(color, uSilverColor, smoothstep(0.2, 0.0, vRadiusNorm) * 0.25 + vStress * 0.45);

    // Keep outer web crisp and center softer so portrait/text never feels muddy
    float centerSoft = smoothstep(0.06, 0.34, vRadiusNorm);
    float outerSoft = smoothstep(1.04, 0.72, vRadiusNorm);
    float alpha = (0.18 + 0.24 * pulse + vStress * 0.22) * (0.45 + 0.55 * centerSoft) * outerSoft * uLayerOpacity;

    if (alpha <= 0.008) discard;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.78));
  }
`;

export const volumetricRayVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const volumetricRayFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uTealColor;
  uniform vec3 uPurpleColor;
  uniform vec3 uCrimsonColor;

  varying vec2 vUv;

  void main() {
    float beamX = smoothstep(0.0, 0.5, vUv.x) * smoothstep(1.0, 0.5, vUv.x);
    float beamY = pow(1.0 - vUv.y, 1.35) * smoothstep(0.0, 0.14, vUv.y);
    float shimmer = 0.75 + 0.25 * sin(uTime * 0.9 + vUv.x * 6.0);
    vec3 col = mix(uTealColor, uPurpleColor, vUv.y * 0.75);
    col = mix(col, uCrimsonColor, 0.12 * sin(uTime * 0.5 + vUv.y * 3.0));
    float alpha = beamX * beamY * shimmer * 0.11 * uOpacity;
    if (alpha <= 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const dustParticleVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aColorMix;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.52 + aPhase) * 0.07;
    pos.x += cos(uTime * 0.4 + aPhase * 1.3) * 0.05;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (19.0 / max(1.2, -mvPosition.z));

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.45 + aPhase * 2.2);
    float scrollFade = clamp(1.0 - uScroll * 1.15, 0.0, 1.0);
    vAlpha = twinkle * scrollFade * uOpacity;
    vColorMix = aColorMix;
  }
`;

export const dustParticleFragmentShader = /* glsl */ `
  uniform vec3 uTealColor;
  uniform vec3 uPurpleColor;
  uniform vec3 uCrimsonColor;
  uniform vec3 uSilverColor;

  varying float vAlpha;
  varying float vColorMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 2.1);
    vec3 col = mix(uTealColor, uPurpleColor, smoothstep(0.0, 0.7, vColorMix));
    col = mix(col, uSilverColor, smoothstep(0.7, 0.9, vColorMix) * 0.75);
    col = mix(col, uCrimsonColor, smoothstep(0.9, 1.0, vColorMix) * 0.7);
    gl_FragColor = vec4(col, glow * vAlpha * 0.85);
  }
`;
