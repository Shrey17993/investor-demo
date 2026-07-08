import { ShaderMaterial, Vector3, Color } from 'three';

const MAX_NODES = 20;

export interface GlowNode {
  position: Vector3;
  color: Color;
  intensity: number;
}

export function createFloorGlowMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uDataPositions: { value: new Array(MAX_NODES).fill(null).map(() => new Vector3()) },
      uDataColors: { value: new Array(MAX_NODES).fill(null).map(() => new Color(0x00e699)) },
      uDataIntensities: { value: new Float32Array(MAX_NODES) },
      uDataCount: { value: 0 },
      uTime: { value: 0 },
      uMeshY: { value: 0 },
    },
    vertexShader: `
      varying vec3 vPosition;
      void main() {
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform vec3 uDataPositions[20];
      uniform vec3 uDataColors[20];
      uniform float uDataIntensities[20];
      uniform int uDataCount;
      uniform float uTime;
      uniform float uMeshY;

      varying vec3 vPosition;

      void main() {
        vec3 glow = vec3(0.0);
        float totalIntensity = 0.0;

        for (int i = 0; i < 20; i++) {
          if (i >= uDataCount) break;
          vec3 delta = vec3(vPosition.x, uMeshY, vPosition.z) - uDataPositions[i];
          float dist = length(delta);
          float pulse = 1.0 + 0.15 * sin(uTime * 1.2 - dist * 0.5 + float(i) * 0.9);
          float gaussian = exp(-dist * dist * 3.0);
          float intensity = uDataIntensities[i] * gaussian * pulse;
          glow += uDataColors[i] * intensity;
          totalIntensity += intensity;
        }

        float baseAlpha = 0.04;
        float glowFactor = clamp(totalIntensity * 0.5, 0.0, 1.0);
        vec3 baseColor = vec3(0.067, 0.071, 0.078); // #111316
        vec3 finalColor = mix(baseColor, glow, glowFactor);
        float glowAlpha = clamp(totalIntensity * 0.55, 0.0, 0.55);

        gl_FragColor = vec4(finalColor, baseAlpha + glowAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: 2, // DoubleSide
  });
}

export function updateFloorGlowMaterial(
  mat: ShaderMaterial,
  nodes: GlowNode[],
  time: number,
) {
  const count = Math.min(nodes.length, MAX_NODES);
  mat.uniforms.uDataCount.value = count;
  mat.uniforms.uTime.value = time;

  for (let i = 0; i < MAX_NODES; i++) {
    if (i < count) {
      mat.uniforms.uDataPositions.value[i].copy(nodes[i].position);
      mat.uniforms.uDataColors.value[i].copy(nodes[i].color);
      mat.uniforms.uDataIntensities.value[i] = nodes[i].intensity;
    } else {
      mat.uniforms.uDataPositions.value[i].set(0, 0, 0);
      mat.uniforms.uDataColors.value[i].set(0, 0, 0);
      mat.uniforms.uDataIntensities.value[i] = 0;
    }
  }
}
