import * as THREE from 'three'

export const nanotechVertexShader = /* glsl */ `
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const nanotechFragmentShader = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform vec3 uSuitColor;
  uniform vec3 uNanoGlow;
  uniform vec3 uOrigin;

  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec2 vUv;

  float hexPattern(vec2 p) {
    p *= 18.0;
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    float d = max(abs(gv.x), dot(abs(gv), normalize(r)));
    return smoothstep(0.42, 0.48, d);
  }

  void main() {
    float dist = distance(vPosition, uOrigin);
    float maxDist = 2.4;
    float threshold = uProgress * maxDist;

    if (dist > threshold) {
      discard;
    }

    float edge = smoothstep(threshold - 0.25, threshold, dist);
    float hex = hexPattern(vUv + vec2(uTime * 0.05));
    vec3 lightDir = normalize(vec3(0.5, 1.0, 0.7));
    float diff = max(dot(vNormal, lightDir), 0.25);

    vec3 base = uSuitColor * diff;
    vec3 glow = uNanoGlow * (edge * 2.4 + hex * 0.35 * edge);
    gl_FragColor = vec4(base + glow, 0.92);
  }
`

export function createNanotechMaterial(suitColor: string, glowColor: string) {
  return new THREE.ShaderMaterial({
    vertexShader: nanotechVertexShader,
    fragmentShader: nanotechFragmentShader,
    transparent: true,
    uniforms: {
      uProgress: { value: 1.0 },
      uTime: { value: 0 },
      uSuitColor: { value: new THREE.Color(suitColor) },
      uNanoGlow: { value: new THREE.Color(glowColor) },
      uOrigin: { value: new THREE.Vector3(0, 0.35, 0.16) }, // Chest Arc Reactor origin
    },
  })
}

// Bezier curve for Mark 42 / Mark 43 flying modular armor parts
export function evalArmorBezier(
  start: THREE.Vector3,
  ctrl: THREE.Vector3,
  end: THREE.Vector3,
  t: number
): THREE.Vector3 {
  const u = 1 - t
  return new THREE.Vector3()
    .addScaledVector(start, u * u)
    .addScaledVector(ctrl, 2 * u * t)
    .addScaledVector(end, t * t)
}
