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
  prewarmCharacterSprites,
  updateUnitHealthBar,
} from './scene/CharacterBuilder';
import { Isometric25DRenderer } from './Isometric25DRenderer';
import { VfxManager } from './scene/VfxManager';
import { CharacterAnimationState, modelRegistry } from './assets/ModelRegistry';

const HORIZONTAL_FOV_DEGREES = 20;
// Must match the simulation's DEATH_FALL_MS in App.tsx and the 0.73s death clip.
const DEATH_FALL_MS = 780;
const CORPSE_FADE_MS = 420;
const POLICE_CORPSE_KEEP_MS = 1100;
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);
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
  animationState?: CharacterAnimationState;
  animKey?: CharacterAnimationState;
  lastX?: number;
  deathAt?: number;
  lastHp?: number;
  hitUntil?: number;
  lastShotTime?: number;
  lastAttackTime?: number;
  fallDir?: number;
  groundDustAt?: number;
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
  private hoverHighlight: THREE.LineSegments | null = null;
  private ghostGroup: THREE.Group | null = null;
  private ghostType: PoliceUnitType | null = null;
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
  private rigQ1 = new THREE.Quaternion();
  private rigQ2 = new THREE.Quaternion();
  private rigQ3 = new THREE.Quaternion();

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
      console.warn('[Scene] WebGL2 is unavailable; using the lightweight 2.5D fallback renderer.');
      this.fallback25D = new Isometric25DRenderer(container);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Scene & Fog — midnight indigo metro night.
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070c17');
    this.scene.fog = new THREE.FogExp2('#070c17', 0.0034);

    // Fixed high-angle PvZ-style view keeps all five lanes aligned.
    this.camera = new THREE.PerspectiveCamera(verticalFovForAspect(width / height), width / height, 0.1, 200);
    this.camera.position.set(-0.5, 21.7, 55.26);
    this.camera.lookAt(-0.5, 1.18, -1.13);

    // Studio PBR environment reflections
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.16;

    // Night Lighting: cool moonlit key with crisp shadows, deep indigo sky fill,
    // a cold rim from the alley and a faint warm bounce off the streetlamps.
    this.hemiLight = new THREE.HemisphereLight(0x33436e, 0x05070c, 0.5);
    this.hemiLight.position.set(0, 24, 0);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xc9dcff, 1.45);
    this.dirLight.position.set(10, 22, 12);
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

    this.rimLight = new THREE.DirectionalLight(0x5b8cff, 1.0);
    this.rimLight.position.set(-10, 10, -12);
    this.scene.add(this.rimLight);

    this.characterFillLight = new THREE.DirectionalLight(0xffc98a, 0.28);
    this.characterFillLight.position.set(0, 6, 16);
    this.scene.add(this.characterFillLight);

    // Build Procedural Textures & 3D Environment
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = generateProceduralTextures(maxAniso);
    setCharacterSurfaceTextures(this.textures);
    prewarmCharacterSprites();
    // Stream the rigged GLBs in the background so the first deployment always
    // lands on fully posed skeletal characters instead of a placeholder.
    void modelRegistry.preload();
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

    // Hover tile highlight & ghost preview: a clean 1px tile border, no filled rings.
    const hoverEdges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.38, 3.9));
    this.hoverHighlight = new THREE.LineSegments(
      hoverEdges,
      new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    this.hoverHighlight.rotation.x = -Math.PI / 2;
    this.hoverHighlight.position.y = 0.075;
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

    this.scheduleNextFrame();
  }

  public setLightingMode(mode: 'daylight' | 'dusk' | 'rain' | 'night' | 'convoy') {
    if (this.fallback25D) {
      this.fallback25D.setLightingMode(mode);
      return;
    }
    if (!this.webglAvailable || !this.scene || !this.dirLight || !this.hemiLight) return;

    // Every stage variant is a night scene; the variants shift tint and haze only.
    if (mode === 'daylight') {
      this.scene.background = new THREE.Color('#0a1224');
      this.scene.fog = new THREE.FogExp2('#0a1224', 0.0033);
      this.dirLight.color.set('#d4e3ff');
      this.dirLight.intensity = 1.6;
      this.hemiLight.intensity = 0.56;
    } else if (mode === 'dusk') {
      this.scene.background = new THREE.Color('#0d1120');
      this.scene.fog = new THREE.FogExp2('#0d1120', 0.0035);
      this.dirLight.color.set('#c3d2f5');
      this.dirLight.intensity = 1.42;
      this.hemiLight.intensity = 0.5;
    } else if (mode === 'rain') {
      this.scene.background = new THREE.Color('#070d18');
      this.scene.fog = new THREE.FogExp2('#070d18', 0.0038);
      this.dirLight.color.set('#aec6ee');
      this.dirLight.intensity = 1.3;
      this.hemiLight.intensity = 0.46;
    } else if (mode === 'night') {
      this.scene.background = new THREE.Color('#060a13');
      this.scene.fog = new THREE.FogExp2('#060a13', 0.0036);
      this.dirLight.color.set('#c9dcff');
      this.dirLight.intensity = 1.45;
      this.hemiLight.intensity = 0.5;
    } else {
      this.scene.background = new THREE.Color('#0b0d18');
      this.scene.fog = new THREE.FogExp2('#0b0d18', 0.0034);
      this.dirLight.color.set('#d8e2ff');
      this.dirLight.intensity = 1.5;
      this.hemiLight.intensity = 0.52;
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
    if (!entry || entry.deathAt !== undefined) return;
    entry.deathAt = performance.now();
    entry.animationState = 'Death';
    const bar = entry.group.getObjectByName('unit-health-bar');
    if (bar) bar.visible = false;
  }

  public setSelectedGhost(type: PoliceUnitType | null) {
    if (this.fallback25D) {
      this.fallback25D.setSelectedGhost(type);
      return;
    }
    if (!this.webglAvailable || !this.ghostGroup) return;
    if (this.ghostType === type) return;
    this.ghostType = type;
    while (this.ghostGroup.children.length > 0) {
      this.ghostGroup.remove(this.ghostGroup.children[0]);
    }
    if (type && type !== 'shovel_tool') {
      const group = createPoliceUnitMesh(type, 100, 100).group;
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh || (child as THREE.Sprite).isSprite) {
          const m = child as THREE.Mesh | THREE.Sprite;
          const cloneMaterial = (material: THREE.Material) => {
            const mat = material.clone();
            mat.transparent = true;
            mat.opacity = 0.48;
            return mat;
          };
          const current = m.material;
          m.material = Array.isArray(current) ? current.map(cloneMaterial) : cloneMaterial(current);
          if ((m as THREE.Mesh).isMesh) (m as THREE.Mesh).castShadow = false;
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
    // Only show the placement border while a unit or the shovel is selected.
    if (this.hoverRow < 0 || this.hoverCol < 0 || !this.ghostType) {
      this.hoverHighlight.visible = false;
      this.ghostGroup.visible = false;
      return;
    }
    const [wx, wz] = this.gridToWorld(this.hoverRow, this.hoverCol);
    const key = `${this.hoverRow},${this.hoverCol}`;
    const isOccupied = this.occupiedTiles.has(key);
    const isShovel = this.ghostType === 'shovel_tool';

    const mat = this.hoverHighlight.material as THREE.LineBasicMaterial;
    if (isShovel) {
      mat.color.setHex(isOccupied ? 0xef4444 : 0x94a3b8);
    } else {
      mat.color.setHex(isOccupied ? 0xef4444 : 0x22d3ee);
    }

    this.hoverHighlight.position.set(wx, 0.075, wz);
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

    // Stage reset/launch: purge any lingering corpses before the next deployment.
    if (units.length === 0 && thieves.length === 0) {
      for (const entry of this.unitMeshes.values()) this.unitsGroup.remove(entry.group);
      this.unitMeshes.clear();
      for (const entry of this.thiefMeshes.values()) this.thievesGroup.remove(entry.group);
      this.thiefMeshes.clear();
      this.vfxManager?.clearBlood();
    }

    // 1. Sync Police Units
    const activeUnitIds = new Set(units.map((u) => u.id));
    for (const [id, entry] of this.unitMeshes.entries()) {
      if (!activeUnitIds.has(id)) {
        if (entry.deathAt !== undefined && nowMs - entry.deathAt < 1100) continue;
        this.unitsGroup.remove(entry.group);
        this.unitMeshes.delete(id);
      }
    }
    units.forEach((u) => {
      const [wx, wz] = this.gridToWorld(u.row, u.col);
      let entry = this.unitMeshes.get(u.id);
      if (!entry) {
        const built = createPoliceUnitMesh(u.type, u.hp, u.maxHp);
        built.group.position.set(wx, 0.05, wz);
        this.unitsGroup!.add(built.group);
        entry = { group: built.group, refs: built.refs, lastHp: u.hp, lastShotTime: u.lastShotTime };
        this.unitMeshes.set(u.id, entry);
      }
      if (!entry) return;
      if (entry.lastHp !== u.hp) {
        updateUnitHealthBar(entry.group, u.hp, u.maxHp, 2.02, 'police');
        // Riot barricade plating visibly darkens as the shield takes damage.
        if (u.type === 'riot_shield' && entry.refs?.shieldMesh) {
          const ratio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
          const wear = 1 - ratio;
          const mat = entry.refs.shieldMesh.material as THREE.MeshStandardMaterial;
          const base = mat.userData.baseColor as THREE.Color | undefined;
          if (base) {
            mat.color.copy(base).multiplyScalar(1 - wear * 0.45);
          }
        }
      }
      entry.policeState = u;
      if (entry.lastShotTime !== undefined && u.lastShotTime > 0 && u.lastShotTime !== entry.lastShotTime && u.type !== 'bomb_squad') {
        const muzzleOffset = u.type === 'swat_sniper' || u.type === 'laser_cannon' ? 0.88 : u.type === 'heavy_gunner' ? 0.76 : 0.62;
        this.vfxManager?.spawnMuzzleFlash(
          `police-muzzle-${u.id}-${u.lastShotTime}`,
          new THREE.Vector3(wx + muzzleOffset, 1.16, wz),
          u.type,
          1,
          nowMs
        );
      }
      entry.lastShotTime = u.lastShotTime;
      if (entry.lastHp !== undefined && u.hp < entry.lastHp) {
        entry.hitUntil = nowMs + 260;
        if (u.type !== 'bomb_squad') {
          this.vfxManager?.spawnBloodSplatter(
            new THREE.Vector3(wx, 1.08, wz + 0.24),
            entry.lastHp - u.hp
          );
        }
      }
      entry.lastHp = u.hp;
      entry.animationState = entry.hitUntil && nowMs < entry.hitUntil
        ? 'Hit'
        : u.recoilUntil && nowMs < u.recoilUntil ? 'Shoot' : 'Idle';
    });

    // 2. Sync Thieves
    const activeThiefIds = new Set(thieves.map((t) => t.id));
    for (const [id, entry] of this.thiefMeshes.entries()) {
      if (!activeThiefIds.has(id)) {
        // The simulation releases corpses after the death clip lands; keep the
        // settled body on the asphalt briefly while its materials dissolve.
        const wasDying = entry.thiefState?.dyingSince !== undefined;
        if (entry.deathAt === undefined) entry.deathAt = nowMs;
        const linger = wasDying ? CORPSE_FADE_MS : 360;
        if (nowMs - entry.deathAt < linger) continue;
        this.thievesGroup.remove(entry.group);
        this.thiefMeshes.delete(id);
      }
    }
    thieves.forEach((t) => {
      const wx = (t.x - 4) * GRID_SPACING_X;
      const wz = (t.row - 2) * GRID_SPACING_Z;
      let entry = this.thiefMeshes.get(t.id);
      if (!entry) {
        const built = createThiefUnitMesh(t.type, t.hp, t.maxHp, t.hasC4 && !t.c4Planted, t.shieldHp ?? 0);
        this.thievesGroup!.add(built.group);
        entry = { group: built.group, refs: built.refs, shieldHp: t.shieldHp ?? 0, lastHp: t.hp, lastAttackTime: t.lastAttackTime };
        this.thiefMeshes.set(t.id, entry);
      }
      if (!entry) return;
      if (entry.lastHp !== t.hp) {
        updateUnitHealthBar(entry.group, t.hp, t.maxHp, t.type === 'giant_enforcer' || t.type === 'iron_juggernaut' ? 2.72 : 2.02, 'thief');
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
      if (t.hp <= 0) {
        // Dead on arrival: strip the health bar and remaining gear instantly.
        const bar = entry.group.getObjectByName('unit-health-bar');
        if (bar) bar.visible = false;
        if (entry.refs?.shieldMesh) entry.refs.shieldMesh.visible = false;
        if (entry.refs?.c4Light) entry.refs.c4Light.visible = false;
      }
      if (
        entry.lastAttackTime !== undefined &&
        t.lastAttackTime > 0 &&
        t.lastAttackTime !== entry.lastAttackTime &&
        t.range > 1
      ) {
        this.vfxManager?.spawnMuzzleFlash(
          `thief-muzzle-${t.id}-${t.lastAttackTime}`,
          new THREE.Vector3(wx - 0.48, 1.16, wz),
          'thief',
          -1,
          nowMs
        );
      }
      entry.lastAttackTime = t.lastAttackTime;
      if (entry.lastHp !== undefined && t.hp < entry.lastHp) {
        entry.hitUntil = nowMs + 260;
        this.vfxManager?.spawnBloodSplatter(
          new THREE.Vector3(wx, 1.08, wz + 0.24),
          entry.lastHp - t.hp
        );
      }
      entry.lastHp = t.hp;
      const moving = entry.lastX !== undefined && Math.abs(t.x - entry.lastX) > 0.00012;
      entry.lastX = t.x;
      const stunned = Boolean(t.stunnedUntil && nowMs < t.stunnedUntil);
      const planting = Boolean(entry.plantingAt && nowMs - entry.plantingAt < 900);
      const firing = nowMs - t.lastAttackTime < 220;
      const fastMover = t.type === 'shiv_runner' || t.type === 'gadget_carrier' || t.type === 'shadow_blinker';
      entry.animationState = t.hp <= 0
        ? 'Death'
        : entry.hitUntil && nowMs < entry.hitUntil
          ? 'Hit'
          : stunned ? 'Hit'
            : planting ? 'Attack'
              : firing ? (t.range > 1 ? 'Shoot' : 'Attack')
                : moving ? (fastMover ? 'Run' : 'Walk') : 'Idle';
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

  private updateCharacterRig(
    entry: CachedEntity,
    faction: 'police' | 'thief',
    deltaSeconds: number,
    t: number,
    nowMs: number,
    idx: number
  ) {
    const refs = entry.refs;
    if (!refs) return;
    const state = entry.animationState ?? 'Idle';
    const dead = state === 'Death';
    const hit = entry.hitUntil !== undefined && nowMs < entry.hitUntil;
    const phase = refs.animationPhase ?? idx;
    const model = refs.model;

    if (model) {
      if (entry.animKey !== state) {
        model.play(state, entry.animKey ? 0.16 : 0);
        entry.animKey = state;
      }
      model.update(deltaSeconds);

      const head = refs.headBone;
      const chest = refs.chestBone;
      if (!dead) {
        if (hit) {
          const k = THREE.MathUtils.clamp((entry.hitUntil! - nowMs) / 260, 0, 1);
          if (chest) chest.quaternion.multiply(this.rigQ1.setFromAxisAngle(X_AXIS, -0.32 * k));
          if (head) head.quaternion.multiply(this.rigQ1.setFromAxisAngle(X_AXIS, -0.2 * k));
        } else if (state === 'Idle' && head) {
          head.quaternion.multiply(this.rigQ1.setFromAxisAngle(Y_AXIS, Math.sin(t * 0.85 + phase) * 0.16));
        } else if (state === 'Shoot' && chest) {
          const recoil = Math.max(0, Math.sin(t * 26 + phase)) * 0.06;
          chest.quaternion.multiply(this.rigQ1.setFromAxisAngle(X_AXIS, 0.05 + recoil));
        }
      }

      for (const material of model.materials) {
        material.emissive.setHex(hit ? 0x7f1d1d : 0x000000);
        material.emissiveIntensity = hit ? 0.7 : 0;
      }

      this.alignWeapon(refs, state);
      if (dead) this.spawnDeathDust(entry, nowMs);
    } else {
      this.animateFallbackRig(entry, state, t, nowMs, phase, hit);
    }

    if (refs.rotaryBarrelGroup) {
      const firing = state === 'Shoot' || state === 'Attack';
      refs.rotaryBarrelGroup.rotation.x = t * (firing ? 22 : 4);
    }

    const fade = this.resolveCorpseFade(entry, faction, nowMs);
    if (fade < 1) this.applyMaterialFade(refs.fadeMaterials, fade);
  }

  private alignWeapon(refs: CharacterAnimationRefs, state: CharacterAnimationState) {
    const weapon = refs.weaponGroup;
    const hand = refs.rightHand;
    if (!weapon || !hand) return;
    const facingSign = refs.facingSign ?? 1;
    const active = state === 'Shoot' || state === 'Attack';
    const pitch = active ? -0.04 : (refs.weaponPitch ?? -0.3);
    hand.getWorldQuaternion(this.rigQ1).invert();
    this.rigQ2.setFromAxisAngle(Y_AXIS, facingSign > 0 ? 0 : Math.PI);
    this.rigQ2.multiply(this.rigQ3.setFromAxisAngle(Z_AXIS, pitch * facingSign));
    weapon.quaternion.copy(this.rigQ1.multiply(this.rigQ2));
  }

  private animateFallbackRig(
    entry: CachedEntity,
    state: CharacterAnimationState,
    t: number,
    nowMs: number,
    phase: number,
    hit: boolean
  ) {
    const refs = entry.refs;
    if (!refs) return;
    if (state === 'Death') {
      const started = entry.thiefState?.dyingSince ?? entry.deathAt ?? nowMs;
      const fall = Math.min(1, Math.max(0, (nowMs - started) / DEATH_FALL_MS));
      const topple = 1 - Math.pow(1 - fall, 2.4);
      if (refs.hipPivot) {
        refs.hipPivot.rotation.x = -1.35 * topple;
        refs.hipPivot.position.y = 1.02 - 0.3 * topple;
      }
      if (refs.leftArm) refs.leftArm.rotation.x = -0.5 * topple;
      if (refs.rightArm) refs.rightArm.rotation.x = -0.4 * topple;
      if (refs.leftLeg) refs.leftLeg.rotation.x = 0.6 * topple;
      if (refs.rightLeg) refs.rightLeg.rotation.x = 0.35 * topple;
      this.spawnDeathDust(entry, nowMs);
      return;
    }
    const moving = state === 'Walk' || state === 'Run';
    const stride = state === 'Run' ? 10 : 6;
    const swing = moving
      ? Math.sin(t * stride + phase) * (state === 'Run' ? 0.62 : 0.4)
      : Math.sin(t * 1.8 + phase) * 0.05;
    if (refs.leftLeg) refs.leftLeg.rotation.x = swing;
    if (refs.rightLeg) refs.rightLeg.rotation.x = -swing;
    const firing = state === 'Shoot' || state === 'Attack';
    if (refs.leftArm) refs.leftArm.rotation.x = firing ? -0.45 : -swing * 0.7;
    if (refs.rightArm) refs.rightArm.rotation.x = firing ? -1.25 : swing * 0.7;
    if (refs.torsoPivot) {
      refs.torsoPivot.rotation.x = moving ? 0.12 : hit ? -0.18 : 0.02 + Math.sin(t * 2 + phase) * 0.02;
    }
    if (refs.headPivot) refs.headPivot.rotation.y = Math.sin(t * 0.8 + phase) * 0.2;
    if (refs.hipPivot) {
      refs.hipPivot.position.y = 1.02 + (moving ? Math.abs(Math.sin(t * stride + phase)) * 0.05 : Math.sin(t * 2 + phase) * 0.01);
    }
  }

  private spawnDeathDust(entry: CachedEntity, nowMs: number) {
    if (entry.groundDustAt !== undefined) return;
    const started = entry.thiefState?.dyingSince ?? entry.deathAt;
    if (started === undefined || nowMs - started < DEATH_FALL_MS - 160) return;
    entry.groundDustAt = nowMs;
    const facingSign = entry.refs?.facingSign ?? 1;
    this.vfxManager?.spawnGroundDust(
      new THREE.Vector3(entry.group.position.x + facingSign * 0.12, 0.06, entry.group.position.z),
      nowMs
    );
  }

  private resolveCorpseFade(entry: CachedEntity, faction: 'police' | 'thief', nowMs: number): number {
    if (entry.deathAt === undefined) return 1;
    const elapsed = nowMs - entry.deathAt;
    if (faction === 'police') {
      const fadeStart = POLICE_CORPSE_KEEP_MS - CORPSE_FADE_MS;
      return elapsed <= fadeStart ? 1 : Math.max(0, 1 - (elapsed - fadeStart) / CORPSE_FADE_MS);
    }
    return Math.max(0, 1 - elapsed / CORPSE_FADE_MS);
  }

  private applyMaterialFade(materials: THREE.Material[] | undefined, fade: number) {
    if (!materials) return;
    for (const material of materials) {
      const transparentMaterial = material as THREE.Material & { opacity: number };
      if (typeof transparentMaterial.opacity !== 'number') continue;
      if (material.userData.fadeBaseOpacity === undefined) {
        material.userData.fadeBaseOpacity = transparentMaterial.opacity;
        material.userData.fadeBaseTransparent = material.transparent;
        material.userData.fadeBaseDepthWrite = material.depthWrite;
      }
      material.transparent = true;
      material.depthWrite = false;
      transparentMaterial.opacity = (material.userData.fadeBaseOpacity as number) * fade;
    }
  }

  private renderFrame = () => {
    if (this.disposed || !this.renderer || !this.scene || !this.camera || !this.envResult) return;

    const deltaSeconds = Math.min(this.clock.getDelta(), 0.1);
    const t = this.clock.elapsedTime;
    const nowMs = performance.now();

    const redPhase = Math.sin(t * 7.5) > 0;
    this.envResult.redSirenMat.emissiveIntensity = redPhase ? 2.9 : 0.08;
    this.envResult.blueSirenMat.emissiveIntensity = redPhase ? 0.08 : 2.9;
    this.envResult.redSirenLight.intensity = redPhase ? 6.4 : 0.2;
    this.envResult.blueSirenLight.intensity = redPhase ? 0.2 : 6.4;

    const vanPulse = 0.75 + Math.sin(t * 6.2) * 0.35;
    this.envResult.vanRedLight.intensity = redPhase ? 2.4 * vanPulse : 0.35;
    this.envResult.vanBlueLight.intensity = redPhase ? 0.35 : 2.4 * vanPulse;

    this.envResult.consoleRefs.forEach((refs, idx) => {
      if (refs.dish) {
        refs.dish.rotation.y = t * 1.4 + idx * 1.1;
      }
      if (refs.aura) {
        (refs.aura.material as THREE.MeshBasicMaterial).opacity = 0.25 + Math.sin(t * 3 + idx) * 0.12;
      }
    });

    this.vfxManager?.updateDispatchDrops(nowMs, this.camera, this.renderer.domElement);
    this.vfxManager?.updateBloodEffects(nowMs);

    let thiefIdx = 0;
    for (const entry of this.thiefMeshes.values()) {
      thiefIdx++;
      this.updateCharacterRig(entry, 'thief', deltaSeconds, t, nowMs, thiefIdx);
      if (entry.refs?.c4Light) {
        const dying = (entry.thiefState?.hp ?? 1) <= 0;
        entry.refs.c4Light.visible = !dying && Math.sin(t * 14.0 + thiefIdx) > 0;
      }
    }
    let unitIdx = 0;
    for (const entry of this.unitMeshes.values()) {
      unitIdx++;
      this.updateCharacterRig(entry, 'police', deltaSeconds, t, nowMs, unitIdx);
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
    if (this.scene) {
      this.scene.traverse((obj) => {
        if ((obj as THREE.Sprite).isSprite) {
          const sprite = obj as THREE.Sprite;
          sprite.material.dispose(); // The canvas texture is shared and remains cached.
        } else if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
          const m = obj as THREE.Mesh;
          if (!m.geometry?.userData.sharedCharacterResource) m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => { if (!mat.userData.sharedCharacterResource) mat.dispose(); });
          } else if (m.material && !m.material.userData.sharedCharacterResource) {
            m.material.dispose();
          }
        }
      });
    }
    disposeCharacterBuilderResources();
    modelRegistry.dispose();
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
