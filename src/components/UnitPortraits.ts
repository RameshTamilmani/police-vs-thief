import * as THREE from 'three';
import { PoliceUnitType } from '../types';
import { POLICE_UNITS } from '../game/constants';
import { createPoliceUnitMesh, disposeBuiltCharacter } from '../game/scene/CharacterBuilder';

const PORTRAIT_TYPES = Object.keys(POLICE_UNITS) as PoliceUnitType[];

function createShovelPortrait(): THREE.Group {
  const group = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.9, 12),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 })
  );
  handle.position.set(0, 0.52, 0);
  handle.rotation.z = -0.45;
  const blade = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.13, 0.2, 8, 12),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.25 })
  );
  blade.position.set(0.2, 0.95, 0);
  blade.rotation.z = -0.45;
  group.add(handle, blade);
  return group;
}

/** Render all ten dock portraits with one temporary WebGL renderer. */
export function renderUnitPortraits(): Partial<Record<PoliceUnitType, string>> {
  const portraits: Partial<Record<PoliceUnitType, string>> = {};
  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(2);
    renderer.setSize(144, 112, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x334155, 2.8));
    const key = new THREE.DirectionalLight(0xfff4e6, 4.0);
    key.position.set(2.8, 5.2, 4.2);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xc8ddff, 1.5);
    fill.position.set(-3.5, 2.2, 4);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0x62c9f5, 2.7);
    rim.position.set(-3.4, 3.4, -3.2);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(27, 144 / 112, 0.1, 20);
    camera.position.set(2.35, 2.28, 3.25);
    camera.lookAt(0, 1.18, 0);

    for (const type of PORTRAIT_TYPES) {
      const model = type === 'shovel_tool'
        ? createShovelPortrait()
        : createPoliceUnitMesh(type, POLICE_UNITS[type].hp, POLICE_UNITS[type].hp).group;
      model.rotation.y = type === 'shovel_tool' ? -0.5 : 0.12;
      scene.add(model);
      renderer.render(scene, camera);
      portraits[type] = renderer.domElement.toDataURL('image/png');
      scene.remove(model);
      disposeBuiltCharacter(model);
    }
  } catch (error) {
    // Canvas/SVG unit icons remain available if WebGL is unavailable.
    console.warn('3D unit portraits are unavailable in this browser.', error);
  } finally {
    renderer?.dispose();
    renderer?.forceContextLoss();
  }
  return portraits;
}
