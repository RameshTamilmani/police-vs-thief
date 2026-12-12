import * as THREE from 'three';
import { GRID_SPACING_X, GRID_SPACING_Z } from './constants';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  PlacedPoliceUnit,
  ActiveThief,
  DroppedFund,
  Projectile,
  PlantedC4,
  VisualBurst,
  PoliceUnitType,
} from '../types';
import { generateProceduralTextures, ProceduralTextures } from './textures/ProceduralTextures';
import { buildPrecinctEnvironment, EnvironmentBuildResult } from './scene/EnvironmentBuilder';
import {
  createPoliceUnitMesh,
  createThiefUnitMesh,
  createPlantedC4Mesh,
  CharacterAnimationRefs,
  disposeCharacterBuilderResources,
  setCharacterSurfaceTextures,
} from './scene/CharacterBuilder';
import { Isometric25DRenderer } from './Isometric25DRenderer';
import { VfxManager } from './scene/VfxManager';
import { modelRegistry as sharedModelRegistry } from './assets/ModelRegistry';
import type { CharacterAnimationState, CharacterModelInstance, CharacterModelKey, EnvironmentModelKey } from './assets/ModelRegistry';

const HORIZONTAL_FOV_DEGREES = 20;
const verticalFovForAspect = (aspect: number) => THREE.MathUtils.radToDeg(
  2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(HORIZONTAL_FOV_DEGREES / 2)) / Math.max(0.1, aspect))
);

interface CachedEntity {
  group: THREE.Group;
  refs?: CharacterAnimationRefs;
  hp?: number;
  led?: THREE.Mesh;
  thiefState?: ActiveThief;
  policeState?: PlacedPoliceUnit;
  plantingAt?: number;
  shieldHp?: number;
  timerFill?: THREE.Mesh;
  model?: CharacterModelInstance;
  modelKey?: CharacterModelKey;
  animationState?: CharacterAnimationState;
  lastX?: number;
  deathAt?: number;
  lastHp?: number;
  hitUntil?: number;
}

function probeWebGL2(): { available: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
    }) as WebGL2RenderingContext | null;
    if (!gl || gl.isContextLost()) {
      return { available: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { available: true, isSoftwareGl };
  } catch {
    return { available: false, isSoftwareGl: true };
  }
}

function policeModelForType(type: PoliceUnitType): CharacterModelKey | null {
  if (type === 'basic_pistol' || type === 'shotgun_officer' || type === 'patrol_officer') return 'police_officer';
  if (type === 'heavy_gunner' || type === 'grenade_launcher' || type === 'swat_sniper') return 'police_swat';
  if (type === 'laser_cannon' || type === 'riot_shield') return 'police_swat';
  if (type === 'bomb_squad') return 'eod_bot';
  return null;
}

function thiefModelForType(type: ActiveThief['type']): CharacterModelKey {
  if (type === 'shiv_runner') return 'thief_runner';
  if (type === 'smg_raider' || type === 'assault_thief' || type === 'gadget_carrier') return 'thief_gunner';
  if (type === 'riot_breacher') return 'thief_breacher';
  return 'thief_saboteur';
}

export class ThreeSceneManager {
  private container: HTMLDivElement;
  private webglAvailable: boolean = false;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private animationFrameId: number = 0;
  private isSoftwareGl: boolean = false;
  private pmremGenerator: THREE.PMREMGenerator | null = null;
  private textures: ProceduralTextures | null = null;
  private envResult: EnvironmentBuildResult | null = null;
  private fallback25D: Isometric25DRenderer | null = null;

  // Dynamic Groups
  private unitsGroup: THREE.Group | null = null;
  private thievesGroup: THREE.Group | null = null;
  private dropsGroup: THREE.Group | null = null;
  private projectilesGroup: THREE.Group | null = null;
  private c4Group: THREE.Group | null = null;
  private burstsGroup: THREE.Group | null = null;

  // Entity caches keyed by ID
  private unitMeshes = new Map<string, CachedEntity>();
  private thiefMeshes = new Map<string, CachedEntity>();
  private latestSceneState: {
    units: PlacedPoliceUnit[];
    thieves: ActiveThief[];
    drops: DroppedFund[];
    projectiles: Projectile[];
    plantedC4s: PlantedC4[];
    bursts: VisualBurst[];
  } = { units: [], thieves: [], drops: [], projectiles: [], plantedC4s: [], bursts: [] };
  private c4Meshes = new Map<string, CachedEntity>();
  private vfxManager: VfxManager | null = null;
  private modelRegistry = sharedModelRegistry;

  // Lighting
  private dirLight: THREE.DirectionalLight | null = null;
  private rimLight: THREE.DirectionalLight | null = null;
  private characterFillLight: THREE.DirectionalLight | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;

  // Interaction & Raycasting
  private raycaster: THREE.Raycaster;
  private mouse: THREE.Vector2;
  private pointerDownPos = { x: 0, y: 0 };
  private hoverRow: number = -1;
  private hoverCol: number = -1;
  private hoverHighlight: THREE.Mesh | null = null;
  private ghostGroup: THREE.Group | null = null;
  private ghostType: PoliceUnitType | null = null;
  private ghostModel: CharacterModelInstance | null = null;
  private occupiedTiles = new Set<string>();

  // Controller cursor
  private cursorRow: number = 2;
  private cursorCol: number = 4;
  private cursorMesh: THREE.Mesh | null = null;
  private showCursor: boolean = false;

  // Callbacks
  private onTileClick?: (row: number, col: number) => void;
  private onTileRightClick?: (row: number, col: number) => void;
  private onDropClick?: (dropId: string) => void;

  private clock = new THREE.Clock();
  private disposed = false;

  constructor(container: HTMLDivElement) {
    this.container = container;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-99, -99);

    const probe = probeWebGL2();
    this.isSoftwareGl = probe.isSoftwareGl;

    if (probe.available) {
      try {
        const canvas = document.createElement('canvas');
        const ctxAttrs: WebGLContextAttributes = {
          alpha: false,
          depth: true,
          stencil: false,
          antialias: !this.isSoftwareGl,
          powerPreference: this.isSoftwareGl ? 'default' : 'high-performance',
          failIfMajorPerformanceCaveat: false,
        };
        const gl = canvas.getContext('webgl2', ctxAttrs) as WebGL2RenderingContext | null;
        if (!gl || gl.isContextLost()) {
          throw new Error('WebGL2 context unavailable');
        }

        this.renderer = new THREE.WebGLRenderer({
          canvas,
          context: gl,
          antialias: !this.isSoftwareGl,
          powerPreference: this.isSoftwareGl ? 'default' : 'high-performance',
          failIfMajorPerformanceCaveat: false,
        });
        this.webglAvailable = true;
      } catch {
        this.webglAvailable = false;
        this.renderer = null;
      }
    }

    if (!this.webglAvailable || !this.renderer) {
      console.warn('[ModelRegistry] WebGL2 is unavailable; the 2.5D fallback renderer cannot display GLB models.');
      this.fallback25D = new Isometric25DRenderer(container);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Scene & Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#1e293b');
    this.scene.fog = new THREE.FogExp2('#1e293b', 0.0028);

    // Fixed high-angle PvZ-style view keeps all five lanes aligned.
    this.camera = new THREE.PerspectiveCamera(verticalFovForAspect(width / height), width / height, 0.1, 200);
    this.camera.position.set(-0.5, 21.7, 55.26);
    this.camera.lookAt(-0.5, 1.18, -1.13);

    // Studio PBR environment reflections
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.35;

    // Bright 3D Scene Lighting: Warm Golden-Hour Key + Cool Sky Fill + Crisp Rim Backlight
    this.hemiLight = new THREE.HemisphereLight(0xc7d2fe, 0x334155, 0.72);
    this.hemiLight.position.set(0, 24, 0);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffe6b8, 2.05);
    this.dirLight.position.set(10, 20, 12);
    this.dirLight.castShadow = !this.isSoftwareGl;
    if (this.dirLight.castShadow) {
      this.dirLight.shadow.mapSize.width = 2048;
      this.dirLight.shadow.mapSize.height = 2048;
      this.dirLight.shadow.camera.left = -11;
      this.dirLight.shadow.camera.right = 11;
      this.dirLight.shadow.camera.top = 10;
      this.dirLight.shadow.camera.bottom = -10;
      this.dirLight.shadow.camera.near = 1;
      this.dirLight.shadow.camera.far = 55;
      this.dirLight.shadow.bias = -0.0005;
      this.dirLight.shadow.normalBias = 0.02;
      this.dirLight.shadow.camera.updateProjectionMatrix();
    }
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    this.rimLight.position.set(-10, 12, -10);
    this.scene.add(this.rimLight);

    this.characterFillLight = new THREE.DirectionalLight(0xdbeafe, 0.42);
    this.characterFillLight.position.set(0, 8, 15);
    this.scene.add(this.characterFillLight);

    // Build Procedural Textures & 3D Environment
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = generateProceduralTextures(maxAniso);
    setCharacterSurfaceTextures(this.textures);
    this.envResult = buildPrecinctEnvironment(this.textures, !this.isSoftwareGl);
    this.scene.add(this.envResult.group);

    // Dynamic Entity Groups
    this.unitsGroup = new THREE.Group();
    this.thievesGroup = new THREE.Group();
    this.dropsGroup = new THREE.Group();
    this.projectilesGroup = new THREE.Group();
    this.c4Group = new THREE.Group();
    this.burstsGroup = new THREE.Group();

    this.scene.add(
      this.unitsGroup,
      this.thievesGroup,
      this.dropsGroup,
      this.projectilesGroup,
      this.c4Group,
      this.burstsGroup
    );
    this.vfxManager = new VfxManager(this.dropsGroup!, this.projectilesGroup!, this.burstsGroup!);

    // Hover tile highlight & ghost preview
    this.hoverHighlight = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 3.9),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      })
    );
    this.hoverHighlight.rotation.x = -Math.PI / 2;
    this.hoverHighlight.position.y = 0.08;
    this.hoverHighlight.visible = false;
    this.scene.add(this.hoverHighlight);

    this.ghostGroup = new THREE.Group();
    this.ghostGroup.visible = false;
    this.scene.add(this.ghostGroup);

    // Controller 3D Grid Cursor
    const cursorGeo = new THREE.BoxGeometry(1.4, 0.16, 3.92);
    const cursorEdges = new THREE.EdgesGeometry(cursorGeo);
    this.cursorMesh = new THREE.Mesh(
      cursorGeo,
      new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.2 })
    );
    const cursorOutline = new THREE.LineSegments(
      cursorEdges,
      new THREE.LineBasicMaterial({ color: 0xfacc15 })
    );
    this.cursorMesh.add(cursorOutline);
    this.cursorMesh.position.set(0, 0.12, 0);
    this.cursorMesh.visible = false;
    this.scene.add(this.cursorMesh);

    // Listeners
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('click', this.onClick);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('resize', this.onWindowResize);
    this.resizeObserver = new ResizeObserver(this.onWindowResize);
    this.resizeObserver.observe(this.container);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    void this.modelRegistry.preload().then(() => {
      if (!this.disposed) {
        this.installEnvironmentModels();
        const latest = this.latestSceneState;
        this.updateScene(latest.units, latest.thieves, latest.drops, latest.projectiles, latest.plantedC4s, latest.bursts);
        if (this.ghostType) {
          const selectedType = this.ghostType;
          this.ghostType = null;
          this.setSelectedGhost(selectedType);
        }
      }
    });

    this.scheduleNextFrame();
  }

  private installEnvironmentModels() {
    if (!this.envResult) return;
    const specs: { key: EnvironmentModelKey; slot: keyof EnvironmentBuildResult['modelFallbacks']; size: THREE.Vector3 }[] = [
      { key: 'bank_vault', slot: 'bankVault', size: new THREE.Vector3(4.2, 9, 14.5) },
      { key: 'city_storefront', slot: 'cityStorefront', size: new THREE.Vector3(29, 8, 5.5) },
      { key: 'getaway_van', slot: 'getawayVan', size: new THREE.Vector3(7.4, 2.8, 2.5) },
    ];

    for (const spec of specs) {
      const fallback = this.envResult.modelFallbacks[spec.slot];
      const replacement = this.modelRegistry.createEnvironment(spec.key, spec.size);
      const parent = fallback.parent;
      if (!replacement || !parent) {
        console.warn(`[ModelRegistry] Keeping procedural ${spec.slot} fallback; ${spec.key} is unavailable.`);
        continue;
      }
      replacement.position.copy(fallback.position);
      replacement.rotation.copy(fallback.rotation);
      if (spec.key === 'city_storefront') replacement.position.z = -11.8;
      if (spec.key === 'bank_vault') replacement.rotation.y += Math.PI / 2;
      if (spec.key === 'getaway_van') replacement.rotation.y -= Math.PI / 2;
      parent.add(replacement);
      parent.remove(fallback);
    }
  }

  public setLightingMode(mode: 'daylight' | 'dusk' | 'rain' | 'night' | 'convoy') {
    if (this.fallback25D) {
      this.fallback25D.setLightingMode(mode);
      return;
    }
    if (!this.webglAvailable || !this.scene || !this.dirLight || !this.hemiLight) return;

    if (mode === 'daylight') {
      this.scene.background = new THREE.Color('#2c3e55');
      this.scene.fog = new THREE.FogExp2('#2c3e55', 0.0025);
      this.dirLight.color.set('#ffe8c2');
      this.dirLight.intensity = 2.0;
      this.hemiLight.intensity = 0.78;
    } else if (mode === 'dusk') {
      this.scene.background = new THREE.Color('#4a2c2a');
      this.scene.fog = new THREE.FogExp2('#4a2c2a', 0.0031);
      this.dirLight.color.set('#fed7aa');
      this.dirLight.intensity = 2.0;
      this.hemiLight.intensity = 0.7;
    } else if (mode === 'rain') {
      this.scene.background = new THREE.Color('#243040');
      this.scene.fog = new THREE.FogExp2('#243040', 0.0032);
      this.dirLight.color.set('#cbd5e1');
      this.dirLight.intensity = 1.95;
      this.hemiLight.intensity = 0.72;
    } else if (mode === 'night') {
      this.scene.background = new THREE.Color('#141c2f');
      this.scene.fog = new THREE.FogExp2('#141c2f', 0.0029);
      this.dirLight.color.set('#bae6fd');
      this.dirLight.intensity = 1.95;
      this.hemiLight.intensity = 0.68;
    } else {
      this.scene.background = new THREE.Color('#3b1d24');
      this.scene.fog = new THREE.FogExp2('#3b1d24', 0.003);
      this.dirLight.color.set('#fecaca');
      this.dirLight.intensity = 2.05;
      this.hemiLight.intensity = 0.72;
    }
  }

  public setCallbacks(
    onTileClick: (row: number, col: number) => void,
    onDropClick: (dropId: string) => void,
    onTileRightClick?: (row: number, col: number) => void
  ) {
    if (this.fallback25D) {
      this.fallback25D.setCallbacks(onTileClick, onDropClick, onTileRightClick);
      return;
    }
    this.onTileClick = onTileClick;
    this.onDropClick = onDropClick;
    this.onTileRightClick = onTileRightClick;
  }

  public collectDrop(dropId: string, onArrive: () => void): boolean {
    if (this.fallback25D) return false;
    return this.vfxManager?.collectDrop(dropId, onArrive) ?? false;
  }

  public markUnitDefeated(unitId: string) {
    const entry = this.unitMeshes.get(unitId);
    if (!entry?.model?.hasAnimation('Death') || entry.deathAt !== undefined) return;
    entry.deathAt = performance.now();
    entry.animationState = 'Death';
    entry.model.play('Death');
  }

  public setSelectedGhost(type: PoliceUnitType | null) {
    if (this.fallback25D) {
      this.fallback25D.setSelectedGhost(type);
      return;
    }
    if (!this.webglAvailable || !this.ghostGroup) return;
    if (this.ghostType === type) return;
    this.ghostType = type;
    this.ghostModel?.mixer.stopAllAction();
    this.ghostModel = null;
    while (this.ghostGroup.children.length > 0) {
      this.ghostGroup.remove(this.ghostGroup.children[0]);
    }
    if (type && type !== 'shovel_tool') {
      const modelKey = policeModelForType(type);
      const model = modelKey ? this.modelRegistry.createCharacter(modelKey, 'positive-x', type) : null;
      this.ghostModel = model;
      const group = model?.group ?? createPoliceUnitMesh(type, 100, 100).group;
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          const cloneMaterial = (material: THREE.Material) => {
            const mat = material.clone();
            mat.transparent = true;
            mat.opacity = 0.48;
            return mat;
          };
          m.material = Array.isArray(m.material) ? m.material.map(cloneMaterial) : cloneMaterial(m.material);
          m.castShadow = false;
        }
      });
      this.ghostGroup.add(group);
    }
    this.updateHoverVisuals();
  }

  private gridToWorld(row: number, col: number): [number, number] {
    return [(col - 4) * GRID_SPACING_X, (row - 2) * GRID_SPACING_Z];
  }

  private updateHoverVisuals() {
    if (!this.hoverHighlight || !this.ghostGroup) return;
    if (this.hoverRow < 0 || this.hoverCol < 0) {
      this.hoverHighlight.visible = false;
      this.ghostGroup.visible = false;
      return;
    }
    const [wx, wz] = this.gridToWorld(this.hoverRow, this.hoverCol);
    const key = `${this.hoverRow},${this.hoverCol}`;
    const isOccupied = this.occupiedTiles.has(key);
    const isShovel = this.ghostType === 'shovel_tool';

    const mat = this.hoverHighlight.material as THREE.MeshBasicMaterial;
    if (isShovel) {
      mat.color.setHex(isOccupied ? 0xef4444 : 0x64748b);
    } else if (this.ghostType) {
      mat.color.setHex(isOccupied ? 0xef4444 : 0x22d3ee);
    } else {
      mat.color.setHex(0x38bdf8);
    }

    this.hoverHighlight.position.set(wx, 0.08, wz);
    this.hoverHighlight.visible = true;

    if (this.ghostType && this.ghostType !== 'shovel_tool' && !isOccupied) {
      this.ghostGroup.position.set(wx, 0.05, wz);
      this.ghostGroup.visible = true;
    } else {
      this.ghostGroup.visible = false;
    }
  }

  private onPointerDown = (event: PointerEvent) => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
  };

  private onMouseMove = (event: MouseEvent) => {
    if (!this.renderer || !this.camera || !this.envResult) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Collect golden Dispatch Badges directly on hover over the 3D street
    if (this.dropsGroup && this.onDropClick) {
      const dropIntersects = this.raycaster.intersectObjects(this.dropsGroup.children, true);
      if (dropIntersects.length > 0) {
        let obj: THREE.Object3D | null = dropIntersects[0].object;
        while (obj && !obj.userData?.dropId) {
          obj = obj.parent;
        }
        if (obj?.userData?.dropId) {
          this.onDropClick(obj.userData.dropId);
        }
      }
    }

    const intersects = this.raycaster.intersectObjects(this.envResult.interactiveTiles);
    if (intersects.length > 0) {
      const data = intersects[0].object.userData as { row: number; col: number };
      this.hoverRow = data.row;
      this.hoverCol = data.col;
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.hoverRow = -1;
      this.hoverCol = -1;
      this.renderer.domElement.style.cursor = 'default';
    }
    this.updateHoverVisuals();
  };

  private onClick = (event: MouseEvent) => {
    if (!this.renderer || !this.camera || !this.envResult || !this.dropsGroup) return;
    // Ignore click if user dragged to orbit the camera
    const dragDist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y
    );
    if (dragDist > 6) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const dropIntersects = this.raycaster.intersectObjects(this.dropsGroup.children, true);
    if (dropIntersects.length > 0 && this.onDropClick) {
      let obj: THREE.Object3D | null = dropIntersects[0].object;
      while (obj && !obj.userData?.dropId) {
        obj = obj.parent;
      }
      if (obj?.userData?.dropId) {
        this.onDropClick(obj.userData.dropId);
        return;
      }
    }

    const tileIntersects = this.raycaster.intersectObjects(this.envResult.interactiveTiles);
    if (tileIntersects.length > 0 && this.onTileClick) {
      const data = tileIntersects[0].object.userData as { row: number; col: number };
      this.onTileClick(data.row, data.col);
    }
  };

  private onContextMenu = (event: MouseEvent) => {
    event.preventDefault();
    if (!this.renderer || !this.camera || !this.envResult) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const tileIntersects = this.raycaster.intersectObjects(this.envResult.interactiveTiles);
    if (tileIntersects.length > 0 && this.onTileRightClick) {
      const data = tileIntersects[0].object.userData as { row: number; col: number };
      this.onTileRightClick(data.row, data.col);
    }
  };

  public updateCursor(row: number, col: number, visible: boolean) {
    if (this.fallback25D) {
      this.fallback25D.updateCursor(row, col, visible);
      return;
    }
    this.cursorRow = row;
    this.cursorCol = col;
    this.showCursor = visible;
    if (!this.cursorMesh) return;
    this.cursorMesh.visible = visible;
    if (visible) {
      const [wx, wz] = this.gridToWorld(row, col);
      this.cursorMesh.position.set(wx, 0.12, wz);
    }
  }

  public getCursorPosition() {
    if (this.fallback25D) {
      return this.fallback25D.getCursorPosition();
    }
    return { row: this.cursorRow, col: this.cursorCol };
  }

  public moveCursor(dRow: number, dCol: number) {
    if (this.fallback25D) {
      this.fallback25D.moveCursor(dRow, dCol);
      return;
    }
    this.cursorRow = Math.max(0, Math.min(4, this.cursorRow + dRow));
    this.cursorCol = Math.max(0, Math.min(8, this.cursorCol + dCol));
    this.updateCursor(this.cursorRow, this.cursorCol, true);
  }

  public updateScene(
    units: PlacedPoliceUnit[],
    thieves: ActiveThief[],
    drops: DroppedFund[],
    projectiles: Projectile[],
    plantedC4s: PlantedC4[] = [],
    bursts: VisualBurst[] = []
  ) {
    this.latestSceneState = { units, thieves, drops, projectiles, plantedC4s, bursts };
    if (this.fallback25D) {
      this.fallback25D.updateScene(units, thieves, drops, projectiles, plantedC4s, bursts);
      return;
    }
    if (
      !this.webglAvailable ||
      !this.unitsGroup ||
      !this.thievesGroup ||
      !this.dropsGroup ||
      !this.projectilesGroup ||
      !this.c4Group ||
      !this.burstsGroup
    ) {
      return;
    }

    this.occupiedTiles.clear();
    units.forEach((u) => this.occupiedTiles.add(`${u.row},${u.col}`));

    const nowMs = performance.now();

    // 1. Sync Police Units
    const activeUnitIds = new Set(units.map((u) => u.id));
    for (const [id, entry] of this.unitMeshes.entries()) {
      if (!activeUnitIds.has(id)) {
        if (entry.deathAt !== undefined && nowMs - entry.deathAt < 1100) continue;
        entry.model?.mixer.stopAllAction();
        this.unitsGroup.remove(entry.group);
        this.unitMeshes.delete(id);
      }
    }
    units.forEach((u) => {
      const [wx, wz] = this.gridToWorld(u.row, u.col);
      let entry = this.unitMeshes.get(u.id);
      const hpBucket = Math.ceil((u.hp / u.maxHp) * 5);
      const modelKey = policeModelForType(u.type);
      const hasModel = modelKey !== null && this.modelRegistry.has(modelKey);
      const needsBuild = !entry
        || (entry.modelKey ? entry.modelKey !== (hasModel ? modelKey : null) : (!hasModel && entry.hp !== hpBucket || hasModel));
      if (needsBuild) {
        if (entry) {
          entry.model?.mixer.stopAllAction();
          this.unitsGroup!.remove(entry.group);
        }
        const model = hasModel && modelKey ? this.modelRegistry.createCharacter(modelKey, 'positive-x', u.type) : null;
        const built = model ? { group: model.group, refs: undefined } : createPoliceUnitMesh(u.type, u.hp, u.maxHp);
        built.group.position.set(wx, 0.05, wz);
        this.unitsGroup!.add(built.group);
        entry = { group: built.group, refs: built.refs, hp: hpBucket, model: model ?? undefined, modelKey: model ? modelKey ?? undefined : undefined };
        this.unitMeshes.set(u.id, entry);
      }
      if (!entry) return;
      if (!entry.model && entry.hp !== hpBucket) {
        this.unitsGroup!.remove(entry.group);
        const built = createPoliceUnitMesh(u.type, u.hp, u.maxHp);
        built.group.position.set(wx, 0.05, wz);
        this.unitsGroup!.add(built.group);
        entry.group = built.group;
        entry.refs = built.refs;
        entry.hp = hpBucket;
      }
      entry.policeState = u;
      if (entry.lastHp !== undefined && u.hp < entry.lastHp) entry.hitUntil = nowMs + 260;
      entry.lastHp = u.hp;
      entry.animationState = entry.hitUntil && nowMs < entry.hitUntil
        ? 'Hit'
        : u.recoilUntil && nowMs < u.recoilUntil ? 'Attack' : 'Idle';
      if (entry.refs?.weaponGroup) {
        const isRecoiling = u.recoilUntil && nowMs < u.recoilUntil;
        entry.refs.weaponGroup.position.x = isRecoiling ? 0.28 : 0.38;
      }
    });

    // 2. Sync Thieves
    const activeThiefIds = new Set(thieves.map((t) => t.id));
    for (const [id, entry] of this.thiefMeshes.entries()) {
      if (!activeThiefIds.has(id)) {
        if (entry.model?.hasAnimation('Death')) {
          if (entry.deathAt === undefined) {
            entry.deathAt = nowMs;
            entry.animationState = 'Death';
            entry.model.play('Death');
          }
          if (nowMs - entry.deathAt < 1100) continue;
        }
        entry.model?.mixer.stopAllAction();
        this.thievesGroup.remove(entry.group);
        this.thiefMeshes.delete(id);
      }
    }
    thieves.forEach((t) => {
      const wx = (t.x - 4) * GRID_SPACING_X;
      const wz = (t.row - 2) * GRID_SPACING_Z;
      const hpBucket = Math.ceil((t.hp / t.maxHp) * 5);
      let entry = this.thiefMeshes.get(t.id);
      const modelKey = thiefModelForType(t.type);
      const hasModel = this.modelRegistry.has(modelKey);
      const needsBuild = !entry
        || (entry.modelKey ? entry.modelKey !== (hasModel ? modelKey : null) : (!hasModel && entry.hp !== hpBucket || hasModel));
      if (needsBuild) {
        if (entry) {
          entry.model?.mixer.stopAllAction();
          this.thievesGroup!.remove(entry.group);
        }
        const model = hasModel ? this.modelRegistry.createCharacter(modelKey, 'negative-x', t.type) : null;
        const built = model ? { group: model.group, refs: undefined } : createThiefUnitMesh(t.type, t.hp, t.maxHp, t.hasC4 && !t.c4Planted, t.shieldHp ?? 0);
        this.thievesGroup!.add(built.group);
        entry = { group: built.group, refs: built.refs, hp: hpBucket, shieldHp: t.shieldHp ?? 0, model: model ?? undefined, modelKey: model?.group.userData.modelKey as CharacterModelKey | undefined };
        this.thiefMeshes.set(t.id, entry);
      }
      if (!entry) return;
      if (!entry.model && entry.hp !== hpBucket) {
        this.thievesGroup!.remove(entry.group);
        const built = createThiefUnitMesh(t.type, t.hp, t.maxHp, t.hasC4 && !t.c4Planted, t.shieldHp ?? 0);
        this.thievesGroup!.add(built.group);
        entry.group = built.group;
        entry.refs = built.refs;
        entry.hp = hpBucket;
      }
      if (entry.shieldHp !== (t.shieldHp ?? 0) && entry.refs?.shieldMesh) {
        if ((t.shieldHp ?? 0) < (entry.shieldHp ?? 0)) entry.hitUntil = nowMs + 260;
        const ratio = Math.max(0, Math.min(1, (t.shieldHp ?? 0) / 180));
        entry.refs.shieldMesh.visible = ratio > 0;
        entry.refs.shieldMesh.scale.y = 0.65 + ratio * 0.35;
        entry.shieldHp = t.shieldHp ?? 0;
      }
      if (t.c4Planted && !entry.thiefState?.c4Planted) entry.plantingAt = nowMs;
      entry.thiefState = t;
      if (entry.lastHp !== undefined && t.hp < entry.lastHp) entry.hitUntil = nowMs + 260;
      entry.lastHp = t.hp;
      const moving = entry.lastX !== undefined && Math.abs(t.x - entry.lastX) > 0.00012;
      entry.lastX = t.x;
      const stunned = Boolean(t.stunnedUntil && nowMs < t.stunnedUntil);
      const planting = Boolean(entry.plantingAt && nowMs - entry.plantingAt < 900);
      const firing = nowMs - t.lastAttackTime < 220;
      entry.animationState = entry.hitUntil && nowMs < entry.hitUntil
        ? 'Hit'
        : stunned ? 'Hit' : planting || firing ? 'Attack' : moving ? (t.type === 'shiv_runner' || t.type === 'gadget_carrier' ? 'Run' : 'Walk') : 'Idle';
      entry.model?.play(entry.animationState);
      entry.group.position.set(wx, 0.05, wz);
    });

    // 3. Sync dispatch badge flights and transient combat VFX.
    this.vfxManager?.syncDispatchDrops(drops, nowMs);
    this.vfxManager?.sync(projectiles, bursts, nowMs);

    // 5. Sync Planted C4s
    const activeC4Ids = new Set(plantedC4s.map((c) => c.id));
    for (const [id, entry] of this.c4Meshes.entries()) {
      if (!activeC4Ids.has(id)) {
        this.c4Group.remove(entry.group);
        this.c4Meshes.delete(id);
      }
    }
    plantedC4s.forEach((c) => {
      if (!this.c4Meshes.has(c.id)) {
        const [wx, wz] = this.gridToWorld(c.row, c.col);
        const { group, led, timerFill } = createPlantedC4Mesh();
        group.position.set(wx, 0.05, wz);
        this.c4Group!.add(group);
        this.c4Meshes.set(c.id, { group, led, timerFill });
      }
      const entry = this.c4Meshes.get(c.id);
      if (entry?.timerFill) {
        const ratio = Math.max(0, Math.min(1, c.timer / c.maxTimer));
        entry.timerFill.scale.x = ratio;
        entry.timerFill.position.x = -0.18 + 0.18 * ratio;
        (entry.timerFill.material as THREE.MeshBasicMaterial).color.setHSL(0.02 + ratio * 0.08, 0.9, 0.48);
      }
    });

  }

  private renderFrame = () => {
    if (this.disposed || !this.renderer || !this.scene || !this.camera || !this.envResult) return;

    const deltaSeconds = Math.min(this.clock.getDelta(), 0.1);
    const t = this.clock.elapsedTime;
    const nowMs = performance.now();

    const redPhase = Math.sin(t * 7.5) > 0;
    this.envResult.redSirenMat.emissiveIntensity = redPhase ? 1.35 : 0.12;
    this.envResult.blueSirenMat.emissiveIntensity = redPhase ? 0.12 : 1.35;
    this.envResult.redSirenLight.intensity = redPhase ? 4.2 : 0.25;
    this.envResult.blueSirenLight.intensity = redPhase ? 0.25 : 4.2;

    this.envResult.consoleRefs.forEach((refs, idx) => {
      if (refs.dish) {
        refs.dish.rotation.y = t * 1.4 + idx * 1.1;
      }
      if (refs.aura) {
        (refs.aura.material as THREE.MeshBasicMaterial).opacity = 0.25 + Math.sin(t * 3 + idx) * 0.12;
      }
    });

    this.vfxManager?.updateDispatchDrops(nowMs, this.camera, this.renderer.domElement);

    let thiefIdx = 0;
    for (const entry of this.thiefMeshes.values()) {
      thiefIdx++;
      entry.model?.update(deltaSeconds);
      if (entry.model) {
        entry.model.play(entry.animationState ?? 'Idle');
        continue;
      }
      const state = entry.thiefState;
      const stunned = Boolean(state?.stunnedUntil && nowMs < state.stunnedUntil);
      const planting = Boolean(entry.plantingAt && nowMs - entry.plantingAt < 900);
      const firing = Boolean(state && nowMs - state.lastAttackTime < 220);
      const swing = Math.sin(t * 7.0 + thiefIdx) * (stunned || planting ? 0.06 : 0.28);
      if (entry.refs?.leftLeg) entry.refs.leftLeg.rotation.z = swing;
      if (entry.refs?.rightLeg) entry.refs.rightLeg.rotation.z = -swing;
      if (entry.refs?.leftArm) entry.refs.leftArm.rotation.z = planting ? -0.8 : firing ? -0.22 : -swing * 0.28;
      if (entry.refs?.rightArm) entry.refs.rightArm.rotation.z = planting ? -0.35 : firing ? 0.12 : swing * 0.28;
      if (entry.refs?.torsoPivot) {
        entry.refs.torsoPivot.rotation.z = planting ? 0.34 : stunned ? -0.14 : firing ? 0.08 : 0.04 + Math.sin(t * 4 + thiefIdx) * 0.025;
      }
      if (entry.refs?.headPivot) entry.refs.headPivot.rotation.z = stunned ? 0.12 : -Math.sin(t * 2 + thiefIdx) * 0.025;
      if (entry.refs?.c4Light) {
        entry.refs.c4Light.visible = Math.sin(t * 14.0 + thiefIdx) > 0;
      }
    }
    if (this.ghostModel) {
      this.ghostModel.update(deltaSeconds);
      this.ghostModel.play('Idle');
    }

    let unitIdx = 0;
    for (const entry of this.unitMeshes.values()) {
      unitIdx++;
      entry.model?.update(deltaSeconds);
      if (entry.model) {
        entry.model.play(entry.animationState ?? 'Idle');
        continue;
      }
      const idleSwing = Math.sin(t * 2.2 + unitIdx) * 0.055;
      if (entry.refs?.hipPivot) entry.refs.hipPivot.rotation.z = Math.sin(t * 1.3 + unitIdx) * 0.018;
      if (entry.refs?.leftLeg) entry.refs.leftLeg.rotation.z = idleSwing;
      if (entry.refs?.rightLeg) entry.refs.rightLeg.rotation.z = -idleSwing;
      if (entry.refs?.leftArm) entry.refs.leftArm.rotation.z = idleSwing * 0.45;
      if (entry.refs?.rightArm) entry.refs.rightArm.rotation.z = -idleSwing * 0.45;
      const recoiling = Boolean(entry.policeState?.recoilUntil && nowMs < entry.policeState.recoilUntil);
      if (entry.refs?.torsoPivot) entry.refs.torsoPivot.rotation.z = recoiling ? -0.055 : idleSwing * 0.25;
      if (entry.refs?.headPivot) entry.refs.headPivot.rotation.z = idleSwing * 0.3;
      if (entry.refs?.weaponMount) entry.refs.weaponMount.rotation.z = recoiling ? -0.045 : 0;
      if (entry.refs?.rotaryBarrelGroup) {
        entry.refs.rotaryBarrelGroup.rotation.x = t * (recoiling ? 18 : 5);
      }
      if (entry.refs?.clawArm) {
        entry.refs.clawArm.rotation.z = Math.sin(t * 2.5) * 0.15;
      }
      if (entry.refs?.clawElbow) entry.refs.clawElbow.rotation.z = -0.24 + Math.sin(t * 1.8) * 0.1;
      if (entry.refs?.clawWrist) entry.refs.clawWrist.rotation.z = 0.12 + Math.sin(t * 2.1 + 0.6) * 0.08;
      if (entry.refs?.beacon) {
        const mat = entry.refs.beacon.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = Math.sin(t * 8.0) > 0 ? 1.8 : 0.2;
      }
    }

    for (const entry of this.c4Meshes.values()) {
      if (entry.led) {
        entry.led.visible = Math.sin(t * 14.0) > 0;
      }
    }

    if (this.showCursor && this.cursorMesh) {
      this.cursorMesh.position.y = 0.12 + Math.sin(t * 5.0) * 0.03;
    }

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  private scheduleNextFrame() {
    if (this.disposed || !this.renderer) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.animationFrameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.animationFrameId = window.setTimeout(this.renderFrame, 32);
        }
      };
      this.animationFrameId = window.setTimeout(poll, 5);
    } else {
      this.animationFrameId = requestAnimationFrame(this.renderFrame);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animationFrameId);
    clearTimeout(this.animationFrameId);

    if (this.fallback25D) {
      this.fallback25D.dispose();
      this.fallback25D = null;
      return;
    }

    if (this.renderer) {
      this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
      this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
      this.renderer.domElement.removeEventListener('click', this.onClick);
      this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenu);
    }
    window.removeEventListener('resize', this.onWindowResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    // VFX owns transient geometry and detaches it before the scene-wide cleanup.
    this.vfxManager?.dispose();
    this.vfxManager = null;
    this.ghostModel?.mixer.stopAllAction();
    this.unitMeshes.forEach((entry) => entry.model?.mixer.stopAllAction());
    this.thiefMeshes.forEach((entry) => entry.model?.mixer.stopAllAction());

    if (this.scene) {
      this.scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
    }
    disposeCharacterBuilderResources();
    this.textures?.dispose();
    this.pmremGenerator?.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentElement) {
        this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
      }
    }
  }

  private onWindowResize = () => {
    if (!this.container || this.disposed || !this.camera || !this.renderer) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.fov = verticalFovForAspect(this.camera.aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };
}
