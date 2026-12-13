export const waveVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;

  varying vec2 vUv;
  varying float vElevation;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float waveA = sin(pos.x * 0.85 + uTime * 0.75 + uMouse.x * 1.1) * 0.32;
    float waveB = cos(pos.y * 1.15 - uTime * 0.55 + uMouse.y * 0.85) * 0.22;
    float organic = (noise(vec2(pos.x * 0.45 + uTime * 0.18, pos.y * 0.55 - uTime * 0.12)) - 0.5) * 0.55;

    float distToMouse = length(uv - (uMouse * 0.5 + 0.5));
    float ripple = sin(distToMouse * 14.0 - uTime * 2.2) * exp(-distToMouse * 3.2) * 0.25;

    float elevation = waveA + waveB + organic + ripple + uScroll * 0.45;
    pos.z += elevation;

    vElevation = elevation;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const waveFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uOpacity;
  uniform vec2 uMouse;
  uniform vec3 uTealColor;
  uniform vec3 uPurpleColor;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    float band1 = sin(vUv.x * 8.0 + vUv.y * 4.5 - uTime * 0.65 + vElevation * 1.8 + uMouse.x * 1.4);
    float band2 = cos(vUv.x * 5.0 - vUv.y * 6.0 + uTime * 0.45 - vElevation * 1.4 + uMouse.y * 1.2);

    float ribbon1 = smoothstep(0.55, 0.98, abs(band1));
    float ribbon2 = smoothstep(0.6, 0.98, abs(band2));

    float colorMix = clamp(vUv.x * 0.65 + sin(uTime * 0.25 + vUv.y * 2.5) * 0.22 + 0.15, 0.0, 1.0);
    vec3 baseColor = mix(uPurpleColor, uTealColor, colorMix);
    vec3 highlightColor = mix(uTealColor, vec3(0.95, 0.95, 0.98), 0.25);

    vec3 finalColor = baseColor * (0.28 + ribbon1 * 0.55) + highlightColor * ribbon2 * 0.35;

    // Soft vignette & vertical mask so the wave blends effortlessly into #0B0B0F
    float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float edgeY = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float scrollFade = clamp(1.0 - uScroll * 1.15, 0.0, 1.0);

    float alpha = (0.14 + ribbon1 * 0.26 + ribbon2 * 0.16) * edgeX * edgeY * uOpacity * scrollFade;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const ringVertexShader = /* glsl */ `
  uniform float uAnchorZ;
  varying vec3 vLocalPos;
  varying float vRelZ;

  void main() {
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vRelZ = worldPos.z - uAnchorZ;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const ringFragmentShader = /* glsl */ `
  uniform float uSide;          // -1.0 for back half, 1.0 for front half
  uniform float uDrawProgress;  // 0.0 -> 1.0 GSAP draw-in
  uniform float uOpacity;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec3 vLocalPos;
  varying float vRelZ;

  void main() {
    if (uSide < 0.0 && vRelZ >= 0.0) discard;
    if (uSide > 0.0 && vRelZ < 0.0) discard;

    // Angle around torus center [0, 1] for draw-in animation
    float angle = atan(vLocalPos.y, vLocalPos.x);
    float normAngle = (angle + 3.14159265) / 6.2831853;
    float drawMask = 1.0 - smoothstep(uDrawProgress - 0.06, uDrawProgress + 0.01, normAngle);
    if (uDrawProgress < 0.995 && drawMask <= 0.01) discard;

    float shimmer = 0.5 + 0.5 * sin(angle * 3.0 - uTime * 1.4);
    vec3 color = mix(uColorA, uColorB, shimmer);

    // Slightly softer alpha for the rear half to accentuate depth
    float depthAlpha = uSide < 0.0 ? 0.42 : 0.9;
    float alpha = depthAlpha * uOpacity * (uDrawProgress >= 0.995 ? 1.0 : drawMask);

    gl_FragColor = vec4(color, alpha);
  }
`;

export const particleVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aColorMix;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;

  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.55 + aPhase) * 0.18 + uScroll * 1.2;
    pos.x += cos(uTime * 0.42 + aPhase * 1.3) * 0.14;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.3 + aPhase * 2.1);
    float scrollFade = clamp(1.0 - uScroll * 1.3, 0.0, 1.0);
    vAlpha = twinkle * scrollFade;
    vColorMix = aColorMix;
  }
`;

export const particleFragmentShader = /* glsl */ `
  uniform vec3 uTealColor;
  uniform vec3 uPurpleColor;

  varying float vAlpha;
  varying float vColorMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 color = mix(uTealColor, uPurpleColor, vColorMix);
    gl_FragColor = vec4(color, glow * vAlpha * 0.72);
  }
`;
