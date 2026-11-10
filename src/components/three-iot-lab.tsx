import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  FINISH_PRESETS,
  FinishPresetId,
  computeExplodedOffset,
  expDamp,
  generateGpioPinPositions,
} from '../lib/three-scene-logic';

// Pre-allocated module-scope scratch objects to guarantee zero GC in the render loop
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _color = new THREE.Color();

function createProceduralBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    const shade = 118 + ((y * 7) % 20);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPcbTraceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#182c22';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle copper circuit traces
  ctx.strokeStyle = '#bd875d';
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const y = 32 + i * 26;
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(180 + (i % 4) * 35, y);
    ctx.lineTo(220 + (i % 4) * 35, y + (i % 2 === 0 ? 18 : -18));
    ctx.lineTo(488, y + (i % 2 === 0 ? 18 : -18));
    ctx.stroke();

    // Via pads
    ctx.fillStyle = '#d6a478';
    ctx.beginPath();
    ctx.arc(24, y, 5, 0, Math.PI * 2);
    ctx.arc(488, y + (i % 2 === 0 ? 18 : -18), 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createMcuLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c8c4be';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#6e452f';
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.fillStyle = '#211b17';
  ctx.font = 'bold 44px Manrope, sans-serif';
  ctx.fillText('ESP32-WROOM', 58, 140);
  ctx.font = '600 28px Manrope, sans-serif';
  ctx.fillStyle = '#5a4638';
  ctx.fillText('S.M. TOHA · AI & IOT LAB', 58, 200);
  ctx.fillText('NILM TELEMETRY CORE', 58, 250);
  ctx.font = '500 24px monospace';
  ctx.fillText('240MHz DUAL-CORE · WIFI/BLE', 58, 330);
  ctx.fillText('REV 2.4 · DIU CSE RESEARCH', 58, 375);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createOledScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0b131e';
  ctx.fillRect(0, 0, 512, 256);

  // Header bar
  ctx.fillStyle = '#bd875d';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('NILM LOAD MONITOR · LIVE', 24, 42);

  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 42px monospace';
  ctx.fillText('242.8 W   0.98 PF', 24, 102);

  // Waveform plot
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 24; x <= 488; x += 8) {
    const t = (x - 24) / 464;
    const y =
      182 +
      Math.sin(t * Math.PI * 6) * 32 +
      Math.sin(t * Math.PI * 18) * 10;
    if (x === 24) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export const ThreeIotLab: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // UI state (decoupled from WebGL lifecycle via mutable stateRef)
  const [explodedPct, setExplodedPct] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('isometric');
  const [finishPreset, setFinishPreset] = useState<FinishPresetId>('copper');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [activePartName, setActivePartName] = useState<string>(
    'ESP32-WROOM AI & NILM Telemetry Twin'
  );
  const [pulseActive, setPulseActive] = useState<boolean>(true);

  const stateRef = useRef({
    targetExploded: 0,
    currentExploded: 0,
    cameraPreset: 'isometric' as CameraPresetId,
    cameraTransitionActive: false,
    finishPreset: 'copper' as FinishPresetId,
    pulseActive: true,
  });

  // Sync React controls to mutable ref without recreating the WebGL context
  useEffect(() => {
    stateRef.current.targetExploded = explodedPct / 100;
  }, [explodedPct]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.cameraTransitionActive = true;
  }, [cameraPreset]);

  useEffect(() => {
    stateRef.current.finishPreset = finishPreset;
  }, [finishPreset]);

  useEffect(() => {
    stateRef.current.pulseActive = pulseActive;
  }, [pulseActive]);

  // Keyboard shortcut 'H' to toggle HUD dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Detect software WebGL (SwiftShader / llvmpipe / Basic Render)
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 2. Scene, Horizon Fog & Studio RoomEnvironment
    const scene = new THREE.Scene();
    const bgHex = 0x161412;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3. Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const initialCam = CAMERA_PRESETS.isometric;
    camera.position.set(
      initialCam.position.x,
      initialCam.position.y,
      initialCam.position.z
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(
      initialCam.target.x,
      initialCam.target.y,
      initialCam.target.z
    );
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 2.2;
    controls.maxDistance = 14;
    controls.update();

    const onControlStart = () => {
      stateRef.current.cameraTransitionActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // 4. Balanced Studio 3-Point Lighting Rig + Area Softbox
    const hemiLight = new THREE.HemisphereLight(0xdce9f8, 0x3a2b21, 0.85);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3e0, 2.4);
    keyLight.position.set(5.5, 8.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    const d = 5.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbd875d, 1.45);
    rimLight.position.set(-5.0, 4.2, -4.8);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const areaLight = new THREE.RectAreaLight(0xffeedd, 2.0, 4, 2);
      areaLight.position.set(0, 5.5, -3.5);
      areaLight.lookAt(0, 0.6, 0);
      scene.add(areaLight);
    }

    // 5. Studio Ground Pedestal, Disjoint Depth Grid & Soft Radial Contact Shadow
    const groundGeo = new THREE.CylinderGeometry(9.5, 10.2, 0.3, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e1a17,
      roughness: 0.86,
      metalness: 0.12,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.y = -0.15;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Chapter calibration ring offset at y = 0.006 with polygonOffset
    const ringGeo = new THREE.RingGeometry(2.65, 2.72, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xbd875d,
      transparent: true,
      opacity: 0.38,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.006;
    scene.add(ringMesh);

    // Soft radial contact shadow plane at y = 0.015
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.CircleGeometry(3.1, 36);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.position.y = 0.015;
    scene.add(contactShadow);

    // 6. Procedural Textures & Shared PBR Materials
    const bumpTex = createProceduralBumpTexture(maxAniso);
    const pcbTex = createPcbTraceTexture(maxAniso);
    const mcuLabelTex = createMcuLabelTexture(maxAniso);
    const oledTex = createOledScreenTexture(maxAniso);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: FINISH_PRESETS.copper.chassisHex,
      roughness: 0.68,
      metalness: 0.35,
      bumpMap: bumpTex,
      bumpScale: 0.015,
    });

    const pcbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pcbTex,
      roughness: 0.42,
      metalness: 0.18,
    });

    const shieldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: mcuLabelTex,
      roughness: 0.22,
      metalness: 0.88,
      anisotropy: 0.75,
      clearcoat: 0.3,
    });

    const copperMat = new THREE.MeshPhysicalMaterial({
      color: FINISH_PRESETS.copper.primaryMetalHex,
      roughness: 0.2,
      metalness: 0.94,
      anisotropy: 0.6,
    });

    const aluminumMat = new THREE.MeshStandardMaterial({
      color: FINISH_PRESETS.copper.secondaryMetalHex,
      roughness: 0.32,
      metalness: 0.88,
      bumpMap: bumpTex,
      bumpScale: 0.01,
    });

    const oledScreenMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: oledTex,
      emissive: new THREE.Color(0x1d4ed8),
      emissiveMap: oledTex,
      emissiveIntensity: 0.65,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
    });

    const darkPolymerMat = new THREE.MeshStandardMaterial({
      color: 0x181615,
      roughness: 0.76,
      metalness: 0.1,
    });

    const glassDomeMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef8f0,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 1.0,
      roughness: 0.08,
      metalness: 0.05,
      ior: 1.52,
      thickness: 0.8,
      clearcoat: 1.0,
      depthWrite: false,
    });

    // 7. Composite 10-Part Procedural Hero Model (`esp32AssemblyGroup`)
    // Bottom-center pivot sits flush at y = 0
    const esp32AssemblyGroup = new THREE.Group();
    esp32AssemblyGroup.position.set(0, 0, 0);
    scene.add(esp32AssemblyGroup);

    const assemblyParts: {
      group: THREE.Object3D;
      basePos: THREE.Vector3;
      name: string;
    }[] = [];
    const interactableMeshes: THREE.Object3D[] = [];

    const registerPart = (
      obj: THREE.Object3D,
      baseX: number,
      baseY: number,
      baseZ: number,
      name: string
    ) => {
      obj.position.set(baseX, baseY, baseZ);
      obj.userData.partName = name;
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = !isSoftwareGl;
          child.receiveShadow = !isSoftwareGl;
          child.layers.enable(1);
          child.userData.partName = name;
          interactableMeshes.push(child);
        }
      });
      esp32AssemblyGroup.add(obj);
      assemblyParts.push({
        group: obj,
        basePos: new THREE.Vector3(baseX, baseY, baseZ),
        name,
      });
    };

    // Part 0 (Primary Silhouette): Beveled Machined Base Chassis
    const chassisShape = createRoundedRectShape(3.6, 2.3, 0.24);
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    chassisGeo.rotateX(-Math.PI / 2);
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    registerPart(
      chassisMesh,
      0,
      0.04,
      0,
      'Part 01 · Anodized Espresso Base Chassis (ExtrudeGeometry)'
    );

    // Part 1 (Primary Silhouette): Multi-Layer PCB Substrate with Copper Traces
    const pcbShape = createRoundedRectShape(3.25, 1.98, 0.14);
    const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    pcbGeo.rotateX(-Math.PI / 2);
    const pcbMesh = new THREE.Mesh(pcbGeo, pcbMat);
    registerPart(
      pcbMesh,
      0,
      0.3,
      0,
      'Part 02 · 4-Layer FR4 Telemetry PCB Substrate'
    );

    // Part 2 (Secondary Read): ESP32-WROOM Brushed Metallic RF Shield Module
    const mcuGroup = new THREE.Group();
    const mcuBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.18, 1.05),
      darkPolymerMat
    );
    const mcuShield = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.22, 0.96),
      shieldMat
    );
    mcuShield.position.y = 0.04;
    mcuGroup.add(mcuBase, mcuShield);
    registerPart(
      mcuGroup,
      -0.55,
      0.48,
      0.08,
      'Part 03 · ESP32-WROOM Dual-Core 240MHz RF Shield'
    );

    // Part 3 (Secondary Read): NILM Toroidal Copper Current Transformer Coil
    const nilmCoilGroup = new THREE.Group();
    const ferriteCore = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.13, 20, 40),
      darkPolymerMat
    );
    ferriteCore.rotation.x = Math.PI / 2;
    nilmCoilGroup.add(ferriteCore);

    // Helical copper windings around the torus using TubeGeometry
    const windingPoints: THREE.Vector3[] = [];
    const turns = 28;
    const totalPts = turns * 8;
    for (let i = 0; i <= totalPts; i++) {
      const t = (i / totalPts) * Math.PI * 2;
      const wAngle = t * turns;
      const R = 0.42 + Math.cos(wAngle) * 0.145;
      const y = Math.sin(wAngle) * 0.145;
      windingPoints.push(
        new THREE.Vector3(Math.cos(t) * R, y, Math.sin(t) * R)
      );
    }
    const windingCurve = new THREE.CatmullRomCurve3(windingPoints, true);
    const windingGeo = new THREE.TubeGeometry(windingCurve, 180, 0.018, 6, true);
    const windingMesh = new THREE.Mesh(windingGeo, copperMat);
    nilmCoilGroup.add(windingMesh);
    registerPart(
      nilmCoilGroup,
      0.88,
      0.56,
      0.16,
      'Part 04 · NILM Toroidal Current Transformer Sensor (TubeGeometry)'
    );

    // Part 4 (Secondary Read): Turned Aluminum Multi-Fin Thermal Turret (LatheGeometry)
    const lathePoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.28, 0),
      new THREE.Vector2(0.28, 0.08),
      new THREE.Vector2(0.18, 0.1),
      new THREE.Vector2(0.32, 0.14),
      new THREE.Vector2(0.32, 0.2),
      new THREE.Vector2(0.18, 0.22),
      new THREE.Vector2(0.3, 0.26),
      new THREE.Vector2(0.3, 0.32),
      new THREE.Vector2(0.15, 0.36),
      new THREE.Vector2(0.22, 0.42),
      new THREE.Vector2(0, 0.44),
    ];
    const heatsinkGeo = new THREE.LatheGeometry(lathePoints, 32);
    const heatsinkMesh = new THREE.Mesh(heatsinkGeo, aluminumMat);
    registerPart(
      heatsinkMesh,
      -0.55,
      0.62,
      -0.56,
      'Part 05 · Turned Aluminum Finned Heat-Sink Turret (LatheGeometry)'
    );

    // Part 5 (Secondary Read): Live OLED Telemetry Waveform Display
    const oledGroup = new THREE.Group();
    const oledBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.08, 0.64),
      darkPolymerMat
    );
    const oledPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 0.54),
      oledScreenMat
    );
    oledPanel.rotation.x = -Math.PI / 2;
    oledPanel.position.y = 0.045;
    oledGroup.add(oledBezel, oledPanel);
    registerPart(
      oledGroup,
      0.22,
      0.56,
      -0.52,
      'Part 06 · Bilingual & NILM Live OLED Waveform Display'
    );

    // Part 6 (Accent Detail): USB-C Telemetry & Power Port
    const usbShape = createRoundedRectShape(0.46, 0.18, 0.07);
    const usbGeo = new THREE.ExtrudeGeometry(usbShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    usbGeo.rotateY(Math.PI / 2);
    const usbMesh = new THREE.Mesh(usbGeo, aluminumMat);
    registerPart(
      usbMesh,
      -1.68,
      0.46,
      0,
      'Part 07 · High-Speed USB-C Serial & Power Port'
    );

    // Part 7 (Accent Detail): 2.4GHz 3D Copper Waveguide Antenna (TubeGeometry)
    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.22, 0.16, 0),
      new THREE.Vector3(-0.22, 0.16, -0.28),
      new THREE.Vector3(0, 0.16, -0.28),
      new THREE.Vector3(0, 0.16, -0.52),
      new THREE.Vector3(-0.24, 0.16, -0.52),
    ]);
    const antGeo = new THREE.TubeGeometry(antCurve, 48, 0.028, 8, false);
    const antMesh = new THREE.Mesh(antGeo, copperMat);
    registerPart(
      antMesh,
      -1.22,
      0.46,
      0.32,
      'Part 08 · 2.4GHz Copper Meander Waveguide Antenna'
    );

    // Part 8 (Accent Detail): Dual Electrolytic Power Filter Capacitors
    const capGroup = new THREE.Group();
    const capProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.14, 0),
      new THREE.Vector2(0.14, 0.32),
      new THREE.Vector2(0.11, 0.35),
      new THREE.Vector2(0, 0.35),
    ];
    const capGeo = new THREE.LatheGeometry(capProfile, 24);
    const cap1 = new THREE.Mesh(capGeo, aluminumMat);
    cap1.position.set(-0.18, 0, 0);
    const cap2 = new THREE.Mesh(capGeo, copperMat);
    cap2.position.set(0.18, 0, 0);
    capGroup.add(cap1, cap2);
    registerPart(
      capGroup,
      0.92,
      0.42,
      -0.55,
      'Part 09 · Dual Low-ESR Power Conditioning Capacitors'
    );

    // Part 9 (Accent Detail): Optical Protective Sensor Dome (Multi-layer Glass)
    const domeGroup = new THREE.Group();
    const domeRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.03, 16, 36),
      copperMat
    );
    domeRim.rotation.x = Math.PI / 2;
    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
      glassDomeMat
    );
    domeGlass.renderOrder = 2;
    domeGroup.add(domeRim, domeGlass);
    registerPart(
      domeGroup,
      0.88,
      0.66,
      0.16,
      'Part 10 · Optical Borosilicate Sensor Dome (MeshPhysicalMaterial)'
    );

    // 8. InstancedMesh (> 20 repeated items): 40 Gold-Plated GPIO Header Pins
    const pinCoords = generateGpioPinPositions();
    const pinGeo = new THREE.BoxGeometry(0.045, 0.28, 0.045);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.94,
    });
    const gpioInstanced = new THREE.InstancedMesh(
      pinGeo,
      pinMat,
      pinCoords.length
    );
    gpioInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    pinCoords.forEach((pt, i) => {
      _vec3A.set(pt.x, pt.y, pt.z);
      _scale.set(1, 1 + ((i % 3) - 1) * 0.05, 1);
      _mat4.compose(_vec3A, _quat, _scale);
      gpioInstanced.setMatrixAt(i, _mat4);

      // Subtle warm gold/copper tint variation across pins
      _color.setHSL(0.09 + (i % 4) * 0.008, 0.72, 0.56 + (i % 3) * 0.04);
      gpioInstanced.setColorAt(i, _color);
    });
    gpioInstanced.instanceMatrix.needsUpdate = true;
    if (gpioInstanced.instanceColor) gpioInstanced.instanceColor.needsUpdate = true;
    gpioInstanced.computeBoundingSphere();
    esp32AssemblyGroup.add(gpioInstanced);

    // 9. Satellite Telemetry Pods (3 Composite Multi-Part Groups around the main board)
    const satelliteCoords = [
      { x: -2.25, z: -1.35, label: 'Smart Agri Soil & Humidity Sensor Pod' },
      { x: 2.25, z: -1.35, label: 'TradingSpark Edge AI Co-Processor Node' },
      { x: 0, z: 2.15, label: 'Wireless Presence CSI Transceiver Unit' },
    ];

    satelliteCoords.forEach((sat) => {
      const podGroup = new THREE.Group();
      podGroup.position.set(sat.x, 0, sat.z);

      // Pod base collar (LatheGeometry)
      const podBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, 0.14, 24),
        chassisMat
      );
      podBase.position.y = 0.07;

      // Pod body
      const podBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.32, 24),
        aluminumMat
      );
      podBody.position.y = 0.3;

      // Pod copper ring accent
      const podRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.025, 12, 24),
        copperMat
      );
      podRing.rotation.x = Math.PI / 2;
      podRing.position.y = 0.46;

      // Braided conduit connecting satellite pod to main chassis
      const conduitCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sat.x, 0.12, sat.z),
        new THREE.Vector3(sat.x * 0.55, 0.05, sat.z * 0.55),
        new THREE.Vector3(sat.x * 0.25, 0.14, sat.z * 0.25),
      ]);
      const conduitMesh = new THREE.Mesh(
        new THREE.TubeGeometry(conduitCurve, 24, 0.032, 8, false),
        darkPolymerMat
      );
      scene.add(conduitMesh);

      podGroup.add(podBase, podBody, podRing);
      podGroup.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = !isSoftwareGl;
          c.receiveShadow = !isSoftwareGl;
          c.layers.enable(1);
          c.userData.partName = sat.label;
          interactableMeshes.push(c);
        }
      });
      scene.add(podGroup);
    });

    // 10. High-Performance Raycasting on Layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let lastRaycastMs = 0;

    const handlePointerMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 60) return;
      lastRaycastMs = now;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.partName) {
        renderer.domElement.style.cursor = 'pointer';
      } else {
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handlePointerClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.partName) {
        setActivePartName(String(hits[0].object.userData.partName));
      }
    };

    renderer.domElement.addEventListener('mousemove', handlePointerMove);
    renderer.domElement.addEventListener('click', handlePointerClick);

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 11. Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 12. Paced Animation Loop (`afterDraw` on software WebGL, rAF on GPU)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Apply finish preset colors smoothly
      const finish = FINISH_PRESETS[stateRef.current.finishPreset];
      copperMat.color.setHex(finish.primaryMetalHex);
      aluminumMat.color.setHex(finish.secondaryMetalHex);
      chassisMat.color.setHex(finish.chassisHex);

      // Exponentially damp exploded-view separation
      stateRef.current.currentExploded = expDamp(
        stateRef.current.currentExploded,
        stateRef.current.targetExploded,
        7.5,
        dt
      );

      const expFactor = stateRef.current.currentExploded;
      for (let i = 0; i < assemblyParts.length; i++) {
        const part = assemblyParts[i];
        const offset = computeExplodedOffset(i, expFactor);
        part.group.position.set(
          part.basePos.x + offset.x,
          part.basePos.y + offset.y,
          part.basePos.z + offset.z
        );
      }

      // Update GPIO pins vertical offset during explosion
      const pinLift = expFactor * 0.34;
      for (let i = 0; i < pinCoords.length; i++) {
        const pt = pinCoords[i];
        _vec3A.set(pt.x, pt.y + pinLift, pt.z);
        _scale.set(1, 1, 1);
        _mat4.compose(_vec3A, _quat, _scale);
        gpioInstanced.setMatrixAt(i, _mat4);
      }
      gpioInstanced.instanceMatrix.needsUpdate = true;

      // Subtle telemetry rotation on the NILM magnetic field ring & heat-sink
      if (stateRef.current.pulseActive) {
        esp32AssemblyGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.14;
        oledScreenMat.emissiveIntensity = 0.55 + Math.sin(elapsed * 3.0) * 0.18;
      }

      // Smoothly damp camera toward preset when active
      if (stateRef.current.cameraTransitionActive) {
        const preset = CAMERA_PRESETS[stateRef.current.cameraPreset];
        camera.position.x = expDamp(camera.position.x, preset.position.x, 6, dt);
        camera.position.y = expDamp(camera.position.y, preset.position.y, 6, dt);
        camera.position.z = expDamp(camera.position.z, preset.position.z, 6, dt);
        controls.target.x = expDamp(controls.target.x, preset.target.x, 6, dt);
        controls.target.y = expDamp(controls.target.y, preset.target.y, 6, dt);
        controls.target.z = expDamp(controls.target.z, preset.target.z, 6, dt);

        _vec3B.set(preset.position.x, preset.position.y, preset.position.z);
        if (camera.position.distanceTo(_vec3B) < 0.03) {
          stateRef.current.cameraTransitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('mousemove', handlePointerMove);
      renderer.domElement.removeEventListener('click', handlePointerClick);
      controls.dispose();
      envTexture.dispose();
      bumpTex.dispose();
      pcbTex.dispose();
      mcuLabelTex.dispose();
      oledTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      id="lab-3d"
      aria-label="Interactive 3D ESP32 and AI Hardware Laboratory"
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen bg-[#161412] overflow-hidden'
          : 'relative w-full h-screen min-h-[640px] scroll-mt-12 bg-[#161412] overflow-hidden border-y border-[#2E2722]'
      }
    >
      {/* Dedicated Isolated WebGL Canvas Mount Container */}
      <div
        ref={mountRef}
        data-testid="three-iot-canvas-container"
        className="w-full h-full"
      />

      {/* Minimal Top-Left Specification Badge (Semantic DOM Overlay, no backdrop-filter) */}
      <div
        className={`pointer-events-auto absolute ${
          isFullscreen ? 'top-5' : 'top-14 sm:top-16'
        } left-4 sm:left-8 z-10 max-w-md bg-[#171512]/95 border border-[#382F28] rounded-2xl px-4 py-3 text-[#F4EEE5] shadow-xl`}
      >
        <div className="flex items-center justify-between gap-4 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#BD875D]">
            00 · 3D HARDWARE &amp; AI DIGITAL TWIN
          </span>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? 'Exit fullscreen 3D view' : 'Enter fullscreen 3D view'}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D6CEC2] hover:text-[#BD875D] transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>

        <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
          {activePartName}
        </h2>

        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#A8A096] tabular-nums">
          <span>ESP32-WROOM-32</span>
          <span aria-hidden="true">·</span>
          <span>242.8 W Load</span>
          <span aria-hidden="true">·</span>
          <span>Exploded: {explodedPct}%</span>
        </div>
      </div>

      {/* Unified Collapsible Bottom Control Dock (<= 15% viewport footprint, solid rgba surface) */}
      <div className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 z-10 w-[min(920px,94vw)] flex flex-col items-center">
        {/* Collapse / Expand Tab */}
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#171512]/95 border border-[#382F28] text-[11px] font-semibold text-[#E5DEC9] hover:border-[#BD875D] transition-colors cursor-pointer shadow-md"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#BD875D]" />
              <span>Show 3D Controls (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#BD875D]" />
              <span>Hide Controls (H)</span>
            </>
          )}
        </button>

        {/* Main Horizontal Control Bar */}
        {!dockCollapsed && (
          <div className="w-full bg-[#171512]/95 border border-[#382F28] rounded-2xl px-4 py-3 text-[#F4EEE5] shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* 1. Exploded View CAD Slider */}
            <div className="md:col-span-4 flex flex-col gap-1 md:border-r md:border-[#2E2722] md:pr-3">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <label
                  htmlFor="exploded-view-slider"
                  className="inline-flex items-center gap-1.5 text-[#E5DEC9]"
                >
                  <Layers className="w-3.5 h-3.5 text-[#BD875D]" />
                  <span>Exploded CAD View</span>
                </label>
                <span className="text-[#BD875D] font-bold tabular-nums">
                  {explodedPct}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="exploded-view-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={explodedPct}
                  onChange={(e) => setExplodedPct(Number(e.target.value))}
                  className="w-full accent-[#BD875D] cursor-pointer h-1.5 bg-[#2E2722] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setExplodedPct((prev) => (prev > 10 ? 0 : 85))}
                  className="px-2 py-0.5 rounded-md bg-[#26201B] hover:bg-[#382F28] text-[10px] font-bold text-[#F4EEE5] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {explodedPct > 10 ? 'Assemble' : 'Explode'}
                </button>
              </div>
            </div>

            {/* 2. Camera Angle Presets */}
            <div className="md:col-span-5 flex flex-col gap-1 md:border-r md:border-[#2E2722] md:pr-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#E5DEC9]">
                <Camera className="w-3.5 h-3.5 text-[#BD875D]" />
                <span>Camera Views</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => {
                  const preset = CAMERA_PRESETS[id];
                  const active = cameraPreset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCameraPreset(id)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? 'bg-[#BD875D] text-[#171512] font-bold'
                          : 'bg-[#231E1A] text-[#D6CEC2] hover:bg-[#2E2722]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Material Finishes & Simulation Reset */}
            <div className="md:col-span-3 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#E5DEC9]">
                <span className="inline-flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#BD875D]" />
                  <span>PBR Finish</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setExplodedPct(0);
                    setCameraPreset('isometric');
                    setFinishPreset('copper');
                    setPulseActive(true);
                    setActivePartName('ESP32-WROOM AI & NILM Telemetry Twin');
                  }}
                  aria-label="Reset 3D Lab View"
                  className="inline-flex items-center gap-1 text-[10px] text-[#BD875D] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(Object.keys(FINISH_PRESETS) as FinishPresetId[]).map((id) => {
                  const active = finishPreset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFinishPreset(id)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold capitalize transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? 'bg-[#FBF7F0] text-[#171512] font-bold'
                          : 'bg-[#231E1A] text-[#D6CEC2] hover:bg-[#2E2722]'
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
