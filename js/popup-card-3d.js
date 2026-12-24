/**
 * Photorealistic WebGL2 PBR 3D Pop-Up Birthday Card Engine
 * - True 2nd-order damped physical spring dynamics (fixed-substep integration)
 * - Inertial 360deg touch/mouse orbit with velocity coasting (Apple Quick Look feel)
 * - Dual Light Mode (Daylight Gallery Alabaster) & Dark Mode (Evening Honed Stone) studio lighting
 * - Realistic 400gsm cotton cardstock, sculpted silk ribbon & wax seal unsealing physics
 * - Staged paper-engineering pop-up kinematics (hinged arches, 3-tier patisserie cake with macarons & berries)
 * - Physical 3D Friend Photo Stand with live framing/crop updates & glass-like photographic clearcoat
 * - Streamlined single luxury 3D gift box, slender beeswax candles with glowing embers & curling smoke shader
 * - Aerodynamic drifting gold-leaf confetti
 */

import * as THREE from '../lib/three.module.js';
import { CARD_THEMES } from './card-config.js';
import {
  createStudioEnvironment,
  createCottonPaperBump,
  createFrostingSwirlBump,
  createStrawberryTextures,
  createContactShadowTexture,
  createSmokeSprite,
  createFrontCoverTextures,
  createInnerTopTextures,
  createInnerBottomTextures,
  createAgeCrownTexture,
  createFriendPhotoTexture,
  createCandleFlameMaterial,
} from './procedural-pbr.js';

const CARD_W = 4.2;
const CARD_H = 5.4;
const CARD_T = 0.056;

/**
 * 2nd-Order Physical Spring-Damper Value (frame-rate independent with substeps)
 */
class SpringValue {
  constructor(initial, stiffness = 36, damping = 12) {
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  snap(val) {
    this.value = val;
    this.target = val;
    this.velocity = 0;
  }

  step(dt) {
    const substeps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / substeps;
    for (let i = 0; i < substeps; i++) {
      const force = (this.target - this.value) * this.stiffness;
      const damp = -this.velocity * this.damping;
      this.velocity += (force + damp) * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }
}

export class PopupBirthdayCard3D {
  constructor(canvas, initialConfig, callbacks = {}) {
    this.canvas = canvas;
    this.config = initialConfig;
    this.theme = CARD_THEMES[initialConfig.theme] || CARD_THEMES['oatmeal-linen'];
    this.callbacks = callbacks; // { onUnseal, onCandlesBlown, onGiftClick, onPhotoClick, onOpenProgress }
    this.isLightMode = Boolean(callbacks.initialLightMode);
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;

    // Physical springs for silky real-life motion
    this.openSpring = new SpringValue(0, 26, 10.6); // weighty 400gsm cotton cardstock hinge
    this.sealSpring = new SpringValue(0, 34, 12.2); // smooth wax/ribbon release
    this.windSpring = new SpringValue(0, 48, 12.0);
    this.openProgress = 0;
    this.isUnsealed = false;

    // Candle state + realistic glowing post-blowout ember heat
    this.candlesLit = [1, 1, 1, 1, 1];
    this.candleLitAmount = [1, 1, 1, 1, 1];
    this.candleEmberHeat = [0, 0, 0, 0, 0];
    this.allBlown = false;
    this.blowAccumulator = 0;

    // Inertial Apple Quick-Look Style Orbit Camera Rig (clean framing between top title & bottom dock!)
    this.thetaSpring = new SpringValue(0.22, 30, 11.2);
    this.phiSpring = new SpringValue(0.84, 30, 11.2);
    this.radiusSpring = new SpringValue(10.7, 28, 11.0);
    this.targetXSpring = new SpringValue(0, 28, 11.0);
    this.targetYSpring = new SpringValue(-0.18, 28, 11.0);
    this.targetZSpring = new SpringValue(2.95, 28, 11.0);
    this.inertiaTheta = 0;
    this.inertiaPhi = 0;
    this.isDragging = false;
    this.autoDrift = !this.reducedMotion;

    this.time = 0;
    this.flameMats = [];
    this.emberMats = [];
    this.candleTips = [];
    this.balloons = [];
    this.miniGifts = [];
    this.photoHitMeshes = [];
    this.photoPrintMat = null;
    this.photoStandGroup = null;
    this.archGroup = null;
    this.cakeGroup = null;
    this.balloonGroup = null;
    this.giftGroup = null;
    this.smokeParticles = [];
    this.confettiData = [];

    this._initRenderer();
    this._initScene();
    this._initTextures();
    this._buildStudioStage();
    this._buildCardAndPopup();
    this._buildAmbientMotes();
    this._buildSmokeSystem();
    this._buildConfettiSystem();
    this._bindPointerControls();
    this._applyOpenPose(0, 0);
    this.resize();
    this._startLoop();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.isLightMode ? 1.06 : 1.16;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

    this.envMap = createStudioEnvironment(this.renderer, this.theme, this.isLightMode);
    this.scene.environment = this.envMap;

    // Balanced Architectural Studio 3-Point Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(
      this.isLightMode ? 0xfffdf8 : 0xf7efe4,
      this.isLightMode ? 0xc8c0b4 : 0x15171e,
      this.isLightMode ? 0.92 : 0.48
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(
      this.isLightMode ? 0xfff8ed : this.theme.studioKey,
      this.isLightMode ? 1.85 : 1.95
    );
    this.keyLight.position.set(-5.8, 10.2, 6.4);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 26;
    const d = 6.2;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.00035;
    this.keyLight.shadow.normalBias = 0.015;
    this.keyLight.shadow.radius = 3.8;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(
      this.isLightMode ? 0xeaf1fa : this.theme.studioRim,
      this.isLightMode ? 0.88 : 1.25
    );
    this.rimLight.position.set(6.4, 6.5, -5.2);
    this.scene.add(this.rimLight);

    // Living warm flickering candlelight mounted above the 5 beeswax tapers
    this.candleLight = new THREE.PointLight(0xffa648, 0, 10.5, 1.8);
    this.candleLight.position.set(0, 2.75, 1.88);
    this.scene.add(this.candleLight);
  }

  _initTextures() {
    this.cottonBump = createCottonPaperBump();
    this.frostingBump = createFrostingSwirlBump();
    this.strawberryTex = createStrawberryTextures();
    this.contactShadowTex = createContactShadowTexture();
    this.smokeSprite = createSmokeSprite();
  }

  _buildStudioStage() {
    // Seamless architectural studio surface (sunlit alabaster limestone in Light Mode, honed slate in Dark Mode)
    const floorGeo = new THREE.CylinderGeometry(20, 20, 0.4, 72);
    const floorMat = new THREE.MeshStandardMaterial({
      color: this.isLightMode ? 0xeae6df : 0x101116,
      roughness: this.isLightMode ? 0.68 : 0.42,
      metalness: this.isLightMode ? 0.02 : 0.1,
      bumpMap: this.cottonBump,
      bumpScale: 0.003,
      envMapIntensity: this.isLightMode ? 0.48 : 0.72,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.position.set(0, -0.205, 1.8);
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    // Subtle soft ambient occlusion shadow directly beneath the closed/open card footprint
    const cardAoMat = new THREE.MeshBasicMaterial({
      map: this.contactShadowTex,
      transparent: true,
      opacity: this.isLightMode ? 0.34 : 0.62,
      depthWrite: false,
    });
    this.cardShadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 7.1), cardAoMat);
    this.cardShadowPlane.rotation.x = -Math.PI / 2;
    this.cardShadowPlane.position.set(0.06, -0.001, 2.72);
    this.scene.add(this.cardShadowPlane);
  }

  setAppearance(isLightMode) {
    if (this.isLightMode === isLightMode) return;
    this.isLightMode = isLightMode;
    this.renderer.toneMappingExposure = isLightMode ? 1.06 : 1.16;

    if (this.envMap) this.envMap.dispose();
    this.envMap = createStudioEnvironment(this.renderer, this.theme, isLightMode);
    this.scene.environment = this.envMap;

    this.hemiLight.color.setHex(isLightMode ? 0xfffdf8 : 0xf7efe4);
    this.hemiLight.groundColor.setHex(isLightMode ? 0xc8c0b4 : 0x15171e);
    this.hemiLight.intensity = isLightMode ? 0.92 : 0.48;

    this.keyLight.color.setHex(isLightMode ? 0xfff8ed : this.theme.studioKey);
    this.keyLight.intensity = isLightMode ? 1.85 : 1.95;

    this.rimLight.color.setHex(isLightMode ? 0xeaf1fa : this.theme.studioRim);
    this.rimLight.intensity = isLightMode ? 0.88 : 1.25;

    this.floorMesh.material.color.setHex(isLightMode ? 0xeae6df : 0x101116);
    this.floorMesh.material.roughness = isLightMode ? 0.68 : 0.42;
    this.floorMesh.material.metalness = isLightMode ? 0.02 : 0.1;
    this.floorMesh.material.envMapIntensity = isLightMode ? 0.48 : 0.72;

    this.cardShadowPlane.material.opacity = isLightMode ? 0.34 : 0.62;
    if (this.ambientPoints) {
      this.ambientPoints.material.opacity = isLightMode ? 0.24 : 0.42;
    }
    if (this.smokePoints) {
      this.smokePoints.material.uniforms.uColor.value.setHex(isLightMode ? 0x7c828c : 0xe4e9f2);
    }
  }

  _buildCardAndPopup() {
    if (this.cardRoot) {
      this.scene.remove(this.cardRoot);
    }

    this.cardRoot = new THREE.Group();
    this.scene.add(this.cardRoot);

    this.flameMats = [];
    this.emberMats = [];
    this.candleTips = [];
    this.balloons = [];
    this.miniGifts = [];
    this.photoHitMeshes = [];

    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: this.theme.foil3D,
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.35,
    });

    const paperBackMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.theme.paperColor),
      roughness: 0.9,
      metalness: 0.02,
      bumpMap: this.cottonBump,
      bumpScale: 0.011,
    });

    const frontMaps = createFrontCoverTextures(this.config, this.theme);
    const innerTopMaps = createInnerTopTextures(this.config, this.theme);
    const innerBotMaps = createInnerBottomTextures(this.config, this.theme);

    const makeFoilPanelMat = (maps) =>
      new THREE.MeshStandardMaterial({
        map: maps.map,
        metalnessMap: maps.metalnessMap,
        roughnessMap: maps.roughnessMap,
        bumpMap: maps.bumpMap,
        bumpScale: 0.018,
        metalness: 0.94,
        roughness: 1.0,
        envMapIntensity: 1.45,
      });

    this.frontCoverMat = makeFoilPanelMat(frontMaps);
    this.innerTopMat = makeFoilPanelMat(innerTopMaps);
    this.innerBotMat = makeFoilPanelMat(innerBotMaps);

    // 1. BOTTOM HORIZONTAL CARDSTOCK PANEL
    const botGeo = new THREE.BoxGeometry(CARD_W, CARD_T, CARD_H);
    const botMats = [
      goldEdgeMat,
      goldEdgeMat,
      this.innerBotMat,
      paperBackMat,
      goldEdgeMat,
      goldEdgeMat,
    ];
    this.bottomPanel = new THREE.Mesh(botGeo, botMats);
    this.bottomPanel.position.set(0, CARD_T * 0.5, CARD_H * 0.5);
    this.bottomPanel.castShadow = true;
    this.bottomPanel.receiveShadow = true;
    this.cardRoot.add(this.bottomPanel);

    // Subtle linen spine crease binding strip along z=0
    const spineMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.theme.paperColor).multiplyScalar(0.92),
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: this.cottonBump,
      bumpScale: 0.014,
    });
    const spineMesh = new THREE.Mesh(new THREE.CylinderGeometry(CARD_T * 0.65, CARD_T * 0.65, CARD_W + 0.01, 20), spineMat);
    spineMesh.rotation.z = Math.PI / 2;
    spineMesh.position.set(0, CARD_T, 0);
    this.cardRoot.add(spineMesh);

    // 2. TOP HINGED COVER PANEL (pivots cleanly at the folded spine y=CARD_T, z=0)
    this.coverPivot = new THREE.Group();
    this.coverPivot.position.set(0, CARD_T + 0.003, 0);
    this.cardRoot.add(this.coverPivot);

    const topGeo = new THREE.BoxGeometry(CARD_W, CARD_T, CARD_H);
    const topMats = [
      goldEdgeMat,
      goldEdgeMat,
      this.frontCoverMat,
      this.innerTopMat,
      goldEdgeMat,
      goldEdgeMat,
    ];
    this.topPanel = new THREE.Mesh(topGeo, topMats);
    this.topPanel.position.set(0, CARD_T * 0.5, CARD_H * 0.5);
    this.topPanel.castShadow = true;
    this.topPanel.receiveShadow = true;
    this.coverPivot.add(this.topPanel);

    // 3. WOVEN RAW-SILK RIBBON & HAND-STAMPED WAX SEAL (smoothly slides/lifts on unseal!)
    this.sealGroup = new THREE.Group();
    this.coverPivot.add(this.sealGroup);

    this.ribbonMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.ribbonColor,
      roughness: 0.36,
      metalness: 0.14,
      sheen: 0.9,
      sheenRoughness: 0.42,
      clearcoat: 0.15,
      bumpMap: this.cottonBump,
      bumpScale: 0.006,
      transparent: true,
      opacity: 1,
    });
    this.ribbonBand = new THREE.Mesh(new THREE.BoxGeometry(CARD_W + 0.06, 0.018, 0.28), this.ribbonMat);
    this.ribbonBand.position.set(0, CARD_T + 0.012, CARD_H * 0.89);
    this.ribbonBand.castShadow = true;
    this.sealGroup.add(this.ribbonBand);

    this.waxMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.waxColor,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.22,
      bumpMap: this.cottonBump,
      bumpScale: 0.009,
      transparent: true,
      opacity: 1,
    });
    this.waxMedallion = new THREE.Group();
    this.waxMedallion.position.set(0, CARD_T + 0.045, CARD_H * 0.89);

    const waxRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.062, 22, 48), this.waxMat);
    waxRim.rotation.x = Math.PI / 2;
    waxRim.position.y = 0.008;
    waxRim.castShadow = true;
    this.waxMedallion.add(waxRim);

    const waxCore = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 0.065, 42), this.waxMat);
    waxCore.castShadow = true;
    this.waxMedallion.add(waxCore);

    // Subtle botanical ring relief inside wax stamp
    const waxRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 12, 36), this.waxMat);
    waxRing.rotation.x = Math.PI / 2;
    waxRing.position.y = 0.036;
    this.waxMedallion.add(waxRing);
    this.sealGroup.add(this.waxMedallion);

    // 4. TRUE STAGED PAPER-ENGINEERING POP-UP ASSEMBLY
    this.popupAssembly = new THREE.Group();
    this.popupAssembly.position.set(0, CARD_T, 0);
    this.cardRoot.add(this.popupAssembly);

    this._buildPopupArches(goldEdgeMat);
    this._buildHyperRealCake(goldEdgeMat);
    this._buildEditorialBalloons(goldEdgeMat);
    this._buildFriendPhotoStand(goldEdgeMat);
    this._buildLuxuryGiftBox(goldEdgeMat);
  }

  _buildPopupArches(goldMat) {
    this.archGroup = new THREE.Group();
    this.popupAssembly.add(this.archGroup);

    const cardPaperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.theme.paperColor),
      roughness: 0.88,
      metalness: 0.03,
      bumpMap: this.cottonBump,
      bumpScale: 0.014,
      side: THREE.DoubleSide,
    });

    const createArchLayer = (outerR, innerR, depthZ, heightBase) => {
      const shape = new THREE.Shape();
      shape.moveTo(-outerR, 0);
      shape.lineTo(-outerR, heightBase);
      shape.absarc(0, heightBase, outerR, Math.PI, 0, true);
      shape.lineTo(outerR, 0);
      shape.lineTo(innerR, 0);
      shape.lineTo(innerR, heightBase);
      shape.absarc(0, heightBase, innerR, 0, Math.PI, false);
      shape.lineTo(-innerR, 0);
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.032,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 2,
        curveSegments: 52,
      });
      const mesh = new THREE.Mesh(extrudeGeo, [cardPaperMat, goldMat]);
      mesh.position.set(0, 0, depthZ);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    this.archGroup.add(createArchLayer(1.86, 1.58, 0.34, 1.42));
    this.archGroup.add(createArchLayer(1.50, 1.33, 0.66, 1.24));

    // Delicate brushed-brass hairline halo ring behind cake crown
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.011, 16, 84), goldMat);
    haloRing.position.set(0, 1.9, 0.5);
    this.archGroup.add(haloRing);
  }

  _buildHyperRealCake(goldMat) {
    this.cakeGroup = new THREE.Group();
    this.cakeGroup.position.set(0, 0, 1.9);
    this.popupAssembly.add(this.cakeGroup);

    // Contact AO shadow beneath pedestal
    const cakeAo = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({ map: this.contactShadowTex, transparent: true, opacity: 0.45, depthWrite: false })
    );
    cakeAo.rotation.x = -Math.PI / 2;
    cakeAo.position.y = 0.003;
    this.cakeGroup.add(cakeAo);

    // 1. Turned Brushed-Brass Cake Pedestal Stand (graceful refined silhouette)
    const standPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.84, 0.0),
      new THREE.Vector2(0.81, 0.045),
      new THREE.Vector2(0.38, 0.085),
      new THREE.Vector2(0.19, 0.17),
      new THREE.Vector2(0.17, 0.31),
      new THREE.Vector2(0.28, 0.37),
      new THREE.Vector2(1.32, 0.40),
      new THREE.Vector2(1.35, 0.44),
      new THREE.Vector2(1.29, 0.46),
      new THREE.Vector2(0.01, 0.45),
    ];
    const standMesh = new THREE.Mesh(new THREE.LatheGeometry(standPts, 64), goldMat);
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    this.cakeGroup.add(standMesh);

    // 2. Photorealistic Artisanal Patisserie Materials
    const isDarkCake = this.theme.id === 'obsidian-brass' || this.theme.id === 'burgundy-velvet';

    const tier1Mat = new THREE.MeshPhysicalMaterial({
      color: this.theme.cakeTier1,
      roughness: isDarkCake ? 0.16 : 0.56,
      metalness: 0.02,
      clearcoat: isDarkCake ? 0.92 : 0.14,
      clearcoatRoughness: isDarkCake ? 0.08 : 0.42,
      sheen: isDarkCake ? 0.1 : 0.45,
      sheenRoughness: 0.6,
      bumpMap: this.frostingBump,
      bumpScale: isDarkCake ? 0.005 : 0.013,
      envMapIntensity: 1.25,
    });

    const tier2Mat = new THREE.MeshPhysicalMaterial({
      color: this.theme.cakeTier2,
      roughness: 0.54,
      metalness: 0.01,
      sheen: 0.52,
      sheenRoughness: 0.58,
      clearcoat: 0.12,
      clearcoatRoughness: 0.45,
      bumpMap: this.frostingBump,
      bumpScale: 0.012,
    });

    const tier3Mat = new THREE.MeshPhysicalMaterial({
      color: this.theme.cakeTier3,
      roughness: isDarkCake ? 0.20 : 0.48,
      metalness: 0.02,
      clearcoat: isDarkCake ? 0.85 : 0.22,
      clearcoatRoughness: 0.14,
      bumpMap: this.frostingBump,
      bumpScale: 0.008,
    });

    const dripMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.dripColor,
      metalness: 0.52,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.55,
    });

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xfaf5eb,
      metalness: 0.28,
      roughness: 0.18,
      iridescence: 0.55,
      clearcoat: 0.9,
    });

    // TIER 1
    const y1 = 0.45;
    const h1 = 0.66;
    const r1 = 1.10;
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1 * 1.015, h1, 64), tier1Mat);
    tier1.position.y = y1 + h1 * 0.5;
    tier1.castShadow = true;
    tier1.receiveShadow = true;
    this.cakeGroup.add(tier1);

    // Subtle organic satin glaze drips along Tier 1 crown
    const dripCap = new THREE.Mesh(new THREE.CylinderGeometry(r1 + 0.012, r1 + 0.012, 0.032, 64), dripMat);
    dripCap.position.y = y1 + h1 - 0.008;
    this.cakeGroup.add(dripCap);

    const dripCount = 16;
    for (let i = 0; i < dripCount; i++) {
      const ang = (i / dripCount) * Math.PI * 2 + 0.12;
      const len = 0.11 + ((i * 29) % 9) * 0.028;
      const dRad = 0.026 + (i % 3) * 0.006;
      const dx = Math.cos(ang) * (r1 + 0.003);
      const dz = Math.sin(ang) * (r1 + 0.003);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(dRad * 0.72, dRad * 0.94, len, 12), dripMat);
      stem.position.set(dx, y1 + h1 - len * 0.5, dz);
      this.cakeGroup.add(stem);

      const drop = new THREE.Mesh(new THREE.SphereGeometry(dRad * 1.12, 14, 14), dripMat);
      drop.scale.set(1, 1.18, 1);
      drop.position.set(dx, y1 + h1 - len, dz);
      this.cakeGroup.add(drop);
    }

    // Fine sugar pearls seated flush along base seam
    for (let i = 0; i < 32; i++) {
      const ang = (i / 32) * Math.PI * 2;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.030, 12, 12), i % 3 === 0 ? goldMat : pearlMat);
      pearl.position.set(Math.cos(ang) * (r1 + 0.028), y1 + 0.026, Math.sin(ang) * (r1 + 0.028));
      this.cakeGroup.add(pearl);
    }

    // TIER 2
    const y2 = y1 + h1;
    const h2 = 0.56;
    const r2 = 0.81;
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(r2, r2 * 1.01, h2, 64), tier2Mat);
    tier2.position.y = y2 + h2 * 0.5;
    tier2.castShadow = true;
    tier2.receiveShadow = true;
    this.cakeGroup.add(tier2);

    // Delicate brushed gold ribbon trim at Tier 2 base
    const trim2 = new THREE.Mesh(new THREE.TorusGeometry(r2 + 0.012, 0.015, 14, 64), goldMat);
    trim2.rotation.x = Math.PI / 2;
    trim2.position.y = y2 + 0.016;
    this.cakeGroup.add(trim2);

    // Irregular hand-torn edible 24K gold leaf accents on Tier 2 (warm beaten satin gold in both Light & Dark!)
    const goldLeafMat = new THREE.MeshStandardMaterial({
      color: 0xe6c373,
      metalness: 0.72,
      roughness: 0.28,
      emissive: 0x3b2a0c,
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
      envMapIntensity: 1.5,
    });
    const leafShape = new THREE.Shape();
    leafShape.moveTo(-0.045, -0.028);
    leafShape.lineTo(0.012, -0.038);
    leafShape.lineTo(0.052, -0.008);
    leafShape.lineTo(0.035, 0.036);
    leafShape.lineTo(-0.028, 0.032);
    leafShape.closePath();
    const goldLeafGeo = new THREE.ShapeGeometry(leafShape);

    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2 + 0.42;
      const flake = new THREE.Mesh(goldLeafGeo, goldLeafMat);
      flake.position.set(Math.cos(ang) * (r2 + 0.008), y2 + 0.2 + (i % 3) * 0.09, Math.sin(ang) * (r2 + 0.008));
      flake.lookAt(Math.cos(ang) * 5, flake.position.y, Math.sin(ang) * 5);
      flake.rotation.z = i * 1.1;
      flake.scale.setScalar(0.85 + (i % 3) * 0.22);
      this.cakeGroup.add(flake);
    }

    // TIER 3
    const y3 = y2 + h2;
    const h3 = 0.42;
    const r3 = 0.54;
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(r3, r3 * 1.01, h3, 64), tier3Mat);
    tier3.position.y = y3 + h3 * 0.5;
    tier3.castShadow = true;
    tier3.receiveShadow = true;
    this.cakeGroup.add(tier3);

    const trim3 = new THREE.Mesh(new THREE.TorusGeometry(r3 + 0.007, 0.012, 12, 64), goldMat);
    trim3.rotation.x = Math.PI / 2;
    trim3.position.y = y3 + 0.014;
    this.cakeGroup.add(trim3);

    // Artisanal French Macarons tucked neatly around Tier 2 ledge (photorealistic patisserie detail!)
    const macColors = [0xe8d9cb, 0xd8b5b2, 0xf2e9dc];
    const macCreamMat = new THREE.MeshStandardMaterial({ color: 0xfaf4ec, roughness: 0.52 });
    for (let i = 0; i < 3; i++) {
      const ang = i * ((Math.PI * 2) / 3) + 0.55;
      const mGroup = new THREE.Group();
      const shellMat = new THREE.MeshPhysicalMaterial({
        color: macColors[i],
        roughness: 0.34,
        clearcoat: 0.28,
        clearcoatRoughness: 0.3,
        bumpMap: this.cottonBump,
        bumpScale: 0.003,
      });
      const shellGeo = new THREE.SphereGeometry(0.115, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const topShell = new THREE.Mesh(shellGeo, shellMat);
      topShell.scale.set(1, 0.56, 1);
      topShell.position.y = 0.025;
      topShell.castShadow = true;

      const botShell = new THREE.Mesh(shellGeo, shellMat);
      botShell.scale.set(1, 0.56, 1);
      botShell.rotation.x = Math.PI;
      botShell.position.y = -0.025;
      botShell.castShadow = true;

      const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.045, 22), macCreamMat);
      mGroup.add(topShell, botShell, filling);
      mGroup.position.set(Math.cos(ang) * (r2 - 0.14), y3 + 0.095, Math.sin(ang) * (r2 - 0.14));
      mGroup.rotation.z = -Math.cos(ang) * 0.58;
      mGroup.rotation.x = Math.sin(ang) * 0.58;
      this.cakeGroup.add(mGroup);
    }

    // 5 Photorealistic Glazed Strawberries with Golden Achenes & Natural Sepal Rosettes
    const berryPts = [
      new THREE.Vector2(0.003, 0.0),
      new THREE.Vector2(0.068, 0.022),
      new THREE.Vector2(0.098, 0.075),
      new THREE.Vector2(0.095, 0.132),
      new THREE.Vector2(0.066, 0.188),
      new THREE.Vector2(0.028, 0.222),
      new THREE.Vector2(0.003, 0.236),
    ];
    const berryGeo = new THREE.LatheGeometry(berryPts, 40);
    const berryMat = new THREE.MeshPhysicalMaterial({
      map: this.strawberryTex.map,
      roughness: 0.18,
      metalness: 0.01,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      bumpMap: this.strawberryTex.bump,
      bumpScale: 0.012,
      envMapIntensity: 1.2,
    });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d5a37, roughness: 0.56, metalness: 0.02, side: THREE.DoubleSide });
    const leafShape2 = new THREE.Shape();
    leafShape2.moveTo(0, 0);
    leafShape2.quadraticCurveTo(0.024, 0.025, 0, 0.068);
    leafShape2.quadraticCurveTo(-0.024, 0.025, 0, 0);
    const sepalGeo = new THREE.ShapeGeometry(leafShape2);

    const topY = y3 + h3;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.35;
      const bGroup = new THREE.Group();
      const berry = new THREE.Mesh(berryGeo, berryMat);
      berry.castShadow = true;
      bGroup.add(berry);

      for (let l = 0; l < 6; l++) {
        const leaf = new THREE.Mesh(sepalGeo, leafMat);
        leaf.rotation.x = Math.PI * 0.44;
        leaf.rotation.z = (l / 6) * Math.PI * 2;
        leaf.position.y = 0.014;
        bGroup.add(leaf);
      }

      bGroup.position.set(Math.cos(ang) * (r3 - 0.14), topY - 0.008, Math.sin(ang) * (r3 - 0.14));
      bGroup.rotation.z = -Math.cos(ang) * 0.34;
      bGroup.rotation.x = Math.sin(ang) * 0.34;
      this.cakeGroup.add(bGroup);
    }

    // Minimalist Brushed-Gold Age Medallion Topper
    const ageTex = createAgeCrownTexture(this.config.age, this.theme.foilHex);
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: ageTex,
      transparent: true,
      alphaTest: 0.08,
      metalness: 0.9,
      roughness: 0.22,
      side: THREE.DoubleSide,
      envMapIntensity: 1.5,
    });
    const plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), plaqueMat);
    plaqueMesh.position.set(0, topY + 0.72, -0.24);
    this.cakeGroup.add(plaqueMesh);

    const stemPin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.46, 12), goldMat);
    stemPin.position.set(0, topY + 0.22, -0.24);
    this.cakeGroup.add(stemPin);

    // 5 SLENDER ARTISANAL BEESWAX TAPER CANDLES (with brass holders, braided wicks, glowing embers & organic GLSL flames!)
    const candleWaxMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.candleColor,
      roughness: 0.34,
      metalness: 0.01,
      sheen: 0.35,
      sheenRoughness: 0.45,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
    });
    const wickMat = new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: 0.95 });

    const candleCoords = [
      [0.0, 0.04, 0.58],
      [-0.22, 0.11, 0.49],
      [0.22, 0.11, 0.49],
      [-0.13, -0.13, 0.52],
      [0.13, -0.13, 0.52],
    ];

    candleCoords.forEach(([cx, cz, ch], idx) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(cx, topY, cz);

      // Tiny brushed-brass candle cup seated flush in frosting
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.022, 0.04, 16), goldMat);
      cup.position.y = 0.02;
      cGroup.add(cup);

      // Slender beeswax taper body
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, ch, 20), candleWaxMat);
      stick.position.y = ch * 0.5 + 0.02;
      stick.castShadow = true;
      cGroup.add(stick);

      // Subtle molten wax rim around candle top
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0055, 10, 20), candleWaxMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = ch + 0.02;
      cGroup.add(rim);

      // Braided dark cotton wick
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.055, 8), wickMat);
      wick.position.y = ch + 0.045;
      cGroup.add(wick);

      // Real glowing charred ember tip (glows orange-red right after extinguishing!)
      const emberMat = new THREE.MeshStandardMaterial({
        color: 0x221814,
        emissive: 0xff4c12,
        emissiveIntensity: 0,
        roughness: 0.8,
      });
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 10), emberMat);
      ember.position.y = ch + 0.072;
      cGroup.add(ember);
      this.emberMats.push(emberMat);

      // Crossed-quad organic convection GLSL flame
      const flameMat = createCandleFlameMaterial(idx * 1.43);
      const flameGeo = new THREE.PlaneGeometry(0.15, 0.30, 6, 12);
      flameGeo.translate(0, 0.15, 0);

      const f1 = new THREE.Mesh(flameGeo, flameMat);
      f1.position.y = ch + 0.058;
      const f2 = new THREE.Mesh(flameGeo, flameMat);
      f2.position.y = ch + 0.058;
      f2.rotation.y = Math.PI / 2;
      cGroup.add(f1, f2);

      this.flameMats.push(flameMat);
      this.candleTips.push(new THREE.Vector3(cx, topY + ch + 0.085, 1.9 + cz));
      this.cakeGroup.add(cGroup);
    });
  }

  /**
   * Understated Editorial Sculptural Satin Balloons (3 refined pearlescent spheres on hair-thin silk strings)
   * Replaces cluttered cartoony rainbow balloons with mature gallery styling.
   */
  _buildEditorialBalloons(goldMat) {
    this.balloonGroup = new THREE.Group();
    this.popupAssembly.add(this.balloonGroup);

    const bPts = [
      new THREE.Vector2(0.008, 0.0),
      new THREE.Vector2(0.032, 0.018),
      new THREE.Vector2(0.015, 0.042),
      new THREE.Vector2(0.13, 0.16),
      new THREE.Vector2(0.26, 0.36),
      new THREE.Vector2(0.31, 0.54),
      new THREE.Vector2(0.28, 0.72),
      new THREE.Vector2(0.18, 0.84),
      new THREE.Vector2(0.008, 0.89),
    ];
    const bGeo = new THREE.LatheGeometry(bPts, 40);

    const specs = [
      { anchor: [-1.52, 0, 1.18], pos: [-1.62, 2.38, 1.02], scale: 0.96, colIdx: 0 },
      { anchor: [1.54, 0, 1.18], pos: [1.66, 2.48, 1.00], scale: 0.94, colIdx: 1 },
      { anchor: [1.34, 0, 1.46], pos: [1.26, 2.86, 1.24], scale: 0.78, colIdx: 2 },
    ];

    specs.forEach((sp, i) => {
      const col = this.theme.balloonColors[sp.colIdx % this.theme.balloonColors.length];
      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        metalness: i === 1 ? 0.55 : 0.18,
        roughness: 0.16,
        clearcoat: 0.88,
        clearcoatRoughness: 0.12,
        sheen: 0.4,
        sheenRoughness: 0.4,
        iridescence: 0.35,
        envMapIntensity: 1.4,
      });

      const group = new THREE.Group();
      const mesh = new THREE.Mesh(bGeo, mat);
      mesh.scale.setScalar(sp.scale);
      mesh.position.set(...sp.pos);
      mesh.castShadow = true;
      group.add(mesh);

      const p0 = new THREE.Vector3(...sp.anchor);
      const p2 = new THREE.Vector3(...sp.pos);
      const p1 = p0.clone().lerp(p2, 0.52);
      p1.x += i === 0 ? 0.08 : -0.08;
      p1.z += 0.1;
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      const stringMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.0045, 6, false), goldMat);
      group.add(stringMesh);

      this.balloonGroup.add(group);
      this.balloons.push({ mesh, basePos: new THREE.Vector3(...sp.pos), phase: i * 1.65 });
    });
  }

  /**
   * NEW FEATURE: Real Physical 3D Friend Photo Stand tucked inside the Pop-Up Card!
   * Archival cotton-paper print with real photographic clearcoat sheen, brass easel ledge & soft shadow.
   */
  _buildFriendPhotoStand(goldMat) {
    this.photoStandGroup = new THREE.Group();
    this.photoStandGroup.position.set(-1.18, 0, 3.68);
    this.photoStandGroup.rotation.y = 0.32;
    this.popupAssembly.add(this.photoStandGroup);

    // Grounded contact shadow beneath easel
    const photoAo = new THREE.Mesh(
      new THREE.PlaneGeometry(1.32, 1.05),
      new THREE.MeshBasicMaterial({ map: this.contactShadowTex, transparent: true, opacity: 0.42, depthWrite: false })
    );
    photoAo.rotation.x = -Math.PI / 2;
    photoAo.position.set(0, 0.004, -0.08);
    this.photoStandGroup.add(photoAo);

    const frameW = 0.94;
    const frameH = 1.18;
    const frameT = 0.026;

    // Live photographic front face with realistic Fujifilm/Kodak satin clearcoat sheen
    const primaryPhoto = (this.config.photos && this.config.photos[0]) || null;
    const photoTex = createFriendPhotoTexture(
      primaryPhoto,
      this.config.photoFrameStyle || 'polaroid',
      this.config.photoZoom || 1.0,
      this.config.photoOffsetY || 0,
      this.theme
    );

    this.photoPrintMat = new THREE.MeshPhysicalMaterial({
      map: photoTex,
      roughness: 0.24,
      metalness: 0.01,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      bumpMap: this.cottonBump,
      bumpScale: 0.0025,
      envMapIntensity: 1.15,
    });

    const boardEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xf4efe7,
      roughness: 0.84,
      metalness: 0.02,
      bumpMap: this.cottonBump,
      bumpScale: 0.008,
    });

    const tiltGroup = new THREE.Group();
    tiltGroup.position.set(0, 0.02, 0);
    tiltGroup.rotation.x = -0.22; // natural archival tabletop lean angle

    const printGeo = new THREE.BoxGeometry(frameW, frameH, frameT);
    const printMats = [
      boardEdgeMat,
      boardEdgeMat,
      boardEdgeMat,
      boardEdgeMat,
      this.photoPrintMat, // +z front photographic print
      boardEdgeMat, // -z archival linen backing
    ];
    const printMesh = new THREE.Mesh(printGeo, printMats);
    printMesh.position.set(0, frameH * 0.5, 0);
    printMesh.castShadow = true;
    printMesh.receiveShadow = true;
    printMesh.userData.isPhotoFrame = true;
    tiltGroup.add(printMesh);
    this.photoHitMeshes.push(printMesh);

    // Subtle slender brushed-brass bottom rest bar holding the print
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.04, 0.022, 0.06), goldMat);
    ledge.position.set(0, 0.008, 0.012);
    ledge.castShadow = true;
    ledge.userData.isPhotoFrame = true;
    tiltGroup.add(ledge);
    this.photoHitMeshes.push(ledge);

    // Tiny hinged back cardboard easel strut casting real shadow
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, frameH * 0.72, 0.018), boardEdgeMat);
    leg.position.set(0, frameH * 0.34, -0.22);
    leg.rotation.x = 0.44;
    leg.castShadow = true;
    tiltGroup.add(leg);

    this.photoStandGroup.add(tiltGroup);
  }

  /**
   * Instant zero-rebuild live texture update for the 3D Friend Photo Stand!
   */
  updateFriendPhoto() {
    if (!this.photoPrintMat) return;
    const oldMap = this.photoPrintMat.map;
    const primaryPhoto = (this.config.photos && this.config.photos[0]) || null;
    this.photoPrintMat.map = createFriendPhotoTexture(
      primaryPhoto,
      this.config.photoFrameStyle || 'polaroid',
      this.config.photoZoom || 1.0,
      this.config.photoOffsetY || 0,
      this.theme
    );
    this.photoPrintMat.needsUpdate = true;
    if (oldMap) oldMap.dispose();
  }

  /**
   * Streamlined Single Architectural Luxury Gift Box (reduced from 3 cluttered boxes to 1 refined centerpiece!)
   */
  _buildLuxuryGiftBox(goldMat) {
    this.giftGroup = new THREE.Group();
    this.giftGroup.position.set(1.22, 0, 3.68);
    this.giftGroup.rotation.y = -0.34;
    this.popupAssembly.add(this.giftGroup);

    const giftAo = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({ map: this.contactShadowTex, transparent: true, opacity: 0.44, depthWrite: false })
    );
    giftAo.rotation.x = -Math.PI / 2;
    giftAo.position.y = 0.004;
    this.giftGroup.add(giftAo);

    const bw = 0.58;
    const bh = 0.46;
    const bd = 0.58;

    const boxMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.isLightPaper ? 0xdacbb8 : this.theme.cakeTier1,
      roughness: 0.62,
      metalness: 0.04,
      bumpMap: this.cottonBump,
      bumpScale: 0.01,
      clearcoat: 0.08,
    });

    const silkRibbonMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.ribbonColor,
      roughness: 0.34,
      metalness: 0.16,
      sheen: 0.88,
      sheenRoughness: 0.38,
    });

    const g = new THREE.Group();
    g.position.y = bh * 0.5;
    g.userData.giftIndex = 0;

    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), boxMat);
    body.castShadow = true;
    body.receiveShadow = true;
    body.userData.giftIndex = 0;
    g.add(body);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.036, bh * 0.25, bd + 0.036), boxMat);
    lid.position.y = bh * 0.41;
    lid.castShadow = true;
    lid.userData.giftIndex = 0;
    g.add(lid);

    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.044, bh + 0.04, 0.068), silkRibbonMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.068, bh + 0.04, bd + 0.044), silkRibbonMat);
    rib1.userData.giftIndex = 0;
    rib2.userData.giftIndex = 0;
    g.add(rib1, rib2);

    // Sculpted satin bow loops + central knot
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 14), silkRibbonMat);
    knot.scale.set(1.1, 0.72, 1.1);
    knot.position.y = bh * 0.56;
    g.add(knot);

    [-1, 1].forEach((side) => {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 12, 28), silkRibbonMat);
      bow.scale.set(1.2, 0.78, 0.85);
      bow.position.set(side * 0.082, bh * 0.59, 0);
      bow.rotation.y = side * 0.35;
      bow.rotation.z = side * 0.22;
      bow.castShadow = true;
      bow.userData.giftIndex = 0;
      g.add(bow);
    });

    this.giftGroup.add(g);
    this.miniGifts.push(g);
  }

  _buildAmbientMotes() {
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = 0.2 + Math.random() * 5.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9 + 1.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: this.theme.foil3D,
      size: 0.075,
      map: this.smokeSprite,
      transparent: true,
      opacity: this.isLightMode ? 0.24 : 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ambientPoints = new THREE.Points(geo, mat);
    this.scene.add(this.ambientPoints);
  }

  /**
   * Upgraded Per-Particle Lifecycled Smoke Shader (smooth fade-in, curling expansion, fade-out!)
   */
  _buildSmokeSystem() {
    const maxP = 110;
    const positions = new Float32Array(maxP * 3);
    const alphas = new Float32Array(maxP);
    const sizes = new Float32Array(maxP);
    positions.fill(-999);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: this.smokeSprite },
        uColor: { value: new THREE.Color(this.isLightMode ? 0x7c828c : 0xe4e9f2) },
      },
      vertexShader: `
        attribute float aAlpha;
        attribute float aSize;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (290.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.005) discard;
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(uColor, tex.a * vAlpha * 0.78);
        }
      `,
    });

    this.smokePoints = new THREE.Points(geo, mat);
    this.smokePoints.frustumCulled = false;
    this.scene.add(this.smokePoints);

    this.smokeParticles = Array.from({ length: maxP }, () => ({
      active: false,
      x: 0,
      y: -999,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      maxAge: 2.2,
      seed: Math.random() * 10,
    }));
  }

  _spawnCandleSmoke(tipPos, count = 1) {
    let spawned = 0;
    for (const p of this.smokeParticles) {
      if (!p.active) {
        p.active = true;
        p.x = tipPos.x + (Math.random() - 0.5) * 0.018;
        p.y = tipPos.y;
        p.z = tipPos.z + (Math.random() - 0.5) * 0.018;
        p.vx = (Math.random() - 0.5) * 0.06;
        p.vy = 0.28 + Math.random() * 0.2;
        p.vz = (Math.random() - 0.5) * 0.06;
        p.age = 0;
        p.maxAge = 1.9 + Math.random() * 1.1;
        p.seed = Math.random() * 12;
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  /**
   * Aerodynamic Ultra-Thin Gold-Leaf & Cotton-Paper Confetti
   */
  _buildConfettiSystem() {
    const count = 240;
    const geo = new THREE.PlaneGeometry(0.088, 0.052);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.76,
      roughness: 0.24,
      emissive: 0x3a280a,
      emissiveIntensity: 0.24,
      side: THREE.DoubleSide,
      envMapIntensity: 1.45,
    });
    this.confettiMesh = new THREE.InstancedMesh(geo, mat, count);
    this.confettiMesh.frustumCulled = false;
    this.confettiMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const palette = [
      new THREE.Color(0xdcb460),
      new THREE.Color(this.theme.foil3D),
      new THREE.Color(0xc59742),
      new THREE.Color(0xebd08c),
    ];
    const dummy = new THREE.Object3D();
    dummy.position.set(0, -50, 0);
    dummy.updateMatrix();

    this.confettiData = [];
    for (let i = 0; i < count; i++) {
      this.confettiMesh.setMatrixAt(i, dummy.matrix);
      this.confettiMesh.setColorAt(i, palette[i % palette.length]);
      this.confettiData.push({
        active: false,
        pos: new THREE.Vector3(0, -50, 0),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        vRot: new THREE.Vector3(),
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 4.5 + Math.random() * 4.0,
        drag: 1.4 + Math.random() * 0.9,
      });
    }
    this.confettiMesh.instanceMatrix.needsUpdate = true;
    if (this.confettiMesh.instanceColor) this.confettiMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.confettiMesh);
  }

  launchConfetti() {
    this.confettiData.forEach((c) => {
      c.active = true;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 2.9;
      c.pos.set((Math.random() - 0.5) * 0.5, 2.25 + Math.random() * 0.45, 1.9 + (Math.random() - 0.5) * 0.5);
      c.vel.set(Math.cos(ang) * spd, 2.6 + Math.random() * 3.1, Math.sin(ang) * spd);
      c.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      c.vRot.set((Math.random() - 0.5) * 6.5, (Math.random() - 0.5) * 6.5, (Math.random() - 0.5) * 6.5);
    });
  }

  /* ==========================================================================
     Public API
     ========================================================================== */
  updateConfig(newConfig) {
    const themeChanged = newConfig.theme !== this.config.theme;
    this.config = newConfig;
    this.theme = CARD_THEMES[newConfig.theme] || CARD_THEMES['oatmeal-linen'];

    if (themeChanged) {
      if (this.envMap) this.envMap.dispose();
      this.envMap = createStudioEnvironment(this.renderer, this.theme, this.isLightMode);
      this.scene.environment = this.envMap;
      if (!this.isLightMode) {
        this.keyLight.color.setHex(this.theme.studioKey);
        this.rimLight.color.setHex(this.theme.studioRim);
      }
      if (this.ambientPoints) this.ambientPoints.material.color.setHex(this.theme.foil3D);
    }

    this._buildCardAndPopup();
    this._applyOpenPose(this.openSpring.value, this.sealSpring.value);
    this.flameMats.forEach((m, i) => {
      m.uniforms.uLit.value = this.candleLitAmount[i] ?? 1;
    });
  }

  setTargetOpen(val) {
    const clamped = Math.max(0, Math.min(1, val));
    this.openSpring.target = clamped;
    this.sealSpring.target = clamped > 0.04 ? 1 : 0;
    if (clamped > 0.12 && !this.isUnsealed) {
      this.isUnsealed = true;
    }
  }

  openCard() {
    this.isUnsealed = true;
    this.sealSpring.target = 1;
    this.openSpring.target = 1;
    this.setCameraPreset('open');
  }

  closeCard() {
    this.openSpring.target = 0;
    this.sealSpring.target = 0;
    this.setCameraPreset('sealed');
  }

  setBlowWind(strength) {
    this.windSpring.target = Math.max(0, Math.min(1, strength));
  }

  relightCandles() {
    this.candlesLit = [1, 1, 1, 1, 1];
    this.candleLitAmount = [1, 1, 1, 1, 1];
    this.candleEmberHeat = [0, 0, 0, 0, 0];
    this.allBlown = false;
    this.blowAccumulator = 0;
  }

  setCameraPreset(preset) {
    this.inertiaTheta = 0;
    this.inertiaPhi = 0;
    if (preset === 'sealed') {
      this._setCamSpring(0.22, 0.84, 10.7, 0, -0.18, 2.95);
    } else if (preset === 'open') {
      this._setCamSpring(0.24, 1.02, 10.2, 0, 1.18, 2.15);
    } else if (preset === 'candles') {
      this._setCamSpring(0.06, 1.14, 5.4, 0, 2.15, 1.9);
    } else if (preset === 'photo') {
      this._setCamSpring(-0.24, 1.16, 4.45, -1.08, 0.72, 3.65);
    } else if (preset === 'gifts') {
      this._setCamSpring(0.38, 1.06, 5.3, 1.15, 0.45, 3.65);
    }
  }

  _setCamSpring(theta, phi, radius, tx, ty, tz) {
    this.thetaSpring.target = theta;
    this.phiSpring.target = phi;
    this.radiusSpring.target = radius;
    this.targetXSpring.target = tx;
    this.targetYSpring.target = ty;
    this.targetZSpring.target = tz;
  }

  captureSnapshotDataUrl() {
    const savedPos = this.camera.position.clone();
    const savedQuat = this.camera.quaternion.clone();
    const savedAspect = this.camera.aspect;

    const open = this.openProgress > 0.3;
    const target = open ? new THREE.Vector3(0, 1.48, 1.85) : new THREE.Vector3(0, 0.22, 2.5);
    const radius = open ? 10.3 : 9.4;
    const phi = open ? 1.06 : 0.84;
    const theta = 0.24;
    const sinPhi = Math.sin(phi);
    this.camera.position.set(
      target.x + radius * sinPhi * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * sinPhi * Math.cos(theta)
    );
    this.camera.lookAt(target);
    this.renderer.render(this.scene, this.camera);
    const url = this.canvas.toDataURL('image/png', 1.0);

    this.camera.position.copy(savedPos);
    this.camera.quaternion.copy(savedQuat);
    this.camera.aspect = savedAspect;
    this.renderer.render(this.scene, this.camera);
    return url;
  }

  /* ==========================================================================
     Staged Real-Life Paper-Engineering Pop-Up Kinematics
     ========================================================================== */
  _applyOpenPose(p, sealP) {
    const clampedP = Math.max(0, Math.min(1.04, p));

    // 1. Cover unfolds smoothly from 0deg (flat) to -103deg (natural weighted cotton fold)
    const foldAngle = -clampedP * 1.8;
    this.coverPivot.rotation.x = foldAngle;

    // 2. Wax seal & silk ribbon gently lift, glide right & dissolve smoothly — zero abrupt pop!
    const s = Math.max(0, Math.min(1, sealP));
    const ribbonOpacity = Math.max(0, 1 - s * 1.45);
    this.sealGroup.visible = ribbonOpacity > 0.01;
    if (this.sealGroup.visible) {
      this.ribbonMat.opacity = ribbonOpacity;
      this.waxMat.opacity = ribbonOpacity;
      this.ribbonBand.position.x = s * 0.85;
      this.waxMedallion.position.y = CARD_T + 0.045 + s * 0.28;
      this.waxMedallion.rotation.z = s * 0.22;
    }

    // 3. Staged physical pop-up linkage (avoids cartoony uniform squashing!)
    const popRaw = Math.max(0, Math.min(1, (clampedP - 0.1) / 0.86));
    // Smooth quintic ease for mechanical elegance
    const pop = popRaw * popRaw * popRaw * (popRaw * (popRaw * 6 - 15) + 10);
    this.popupAssembly.visible = pop > 0.005;

    if (this.archGroup) {
      // Arches hinge cleanly out of the center fold from flat (PI/2) to upright (0)
      this.archGroup.rotation.x = (1 - pop) * (Math.PI * 0.48);
      this.archGroup.scale.set(1, 0.12 + pop * 0.88, 1);
    }

    if (this.cakeGroup) {
      // Cake pedestal rises on its internal folded paper V-strut
      const cakePop = Math.max(0, Math.min(1, (clampedP - 0.16) / 0.8));
      const cEase = cakePop * cakePop * (3 - 2 * cakePop);
      this.cakeGroup.scale.set(0.92 + cEase * 0.08, 0.02 + cEase * 0.98, 0.55 + cEase * 0.45);
      this.cakeGroup.position.z = 1.15 + cEase * 0.75;
    }

    if (this.photoStandGroup) {
      const pPop = Math.max(0, Math.min(1, (clampedP - 0.24) / 0.72));
      const pEase = pPop * pPop * (3 - 2 * pPop);
      this.photoStandGroup.visible = pEase > 0.01;
      this.photoStandGroup.rotation.x = (1 - pEase) * (Math.PI * 0.46);
      this.photoStandGroup.scale.setScalar(0.75 + pEase * 0.25);
    }

    if (this.giftGroup) {
      const gPop = Math.max(0, Math.min(1, (clampedP - 0.26) / 0.7));
      const gEase = gPop * gPop * (3 - 2 * gPop);
      this.giftGroup.visible = gEase > 0.01;
      this.giftGroup.scale.set(0.85 + gEase * 0.15, 0.04 + gEase * 0.96, 0.85 + gEase * 0.15);
    }

    if (this.balloonGroup) {
      const bPop = Math.max(0, Math.min(1, (clampedP - 0.3) / 0.68));
      const bEase = bPop * bPop * (3 - 2 * bPop);
      this.balloonGroup.visible = bEase > 0.01;
      this.balloonGroup.scale.set(0.78 + bEase * 0.22, 0.04 + bEase * 0.96, 0.78 + bEase * 0.22);
    }
  }

  /* ==========================================================================
     Inertial Pointer Orbit, Smooth Zoom & Raycast Tap Interactions
     ========================================================================== */
  _bindPointerControls() {
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    let lastMoveTime = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = performance.now();
      this.inertiaTheta = 0;
      this.inertiaPhi = 0;
      this.autoDrift = false;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const now = performance.now();
      const dtMs = Math.max(6, now - lastMoveTime);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      moved += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = now;

      const dTheta = -dx * 0.0068;
      const dPhi = -dy * 0.0058;
      this.thetaSpring.target += dTheta;
      this.phiSpring.target = Math.max(0.32, Math.min(1.42, this.phiSpring.target + dPhi));

      // Record smooth angular velocity for natural inertial coasting on release
      const scale = 16 / dtMs;
      this.inertiaTheta = this.inertiaTheta * 0.45 + dTheta * scale * 0.55;
      this.inertiaPhi = this.inertiaPhi * 0.45 + dPhi * scale * 0.55;
    });

    const endDrag = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;

      if (moved < 9) {
        this.inertiaTheta = 0;
        this.inertiaPhi = 0;

        const rect = this.canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, this.camera);

        if (this.openProgress < 0.25) {
          const hits = raycaster.intersectObject(this.coverPivot, true);
          if (hits.length > 0 && this.callbacks.onUnseal) {
            this.callbacks.onUnseal();
          }
        } else {
          // Check click on the 3D Friend Photo Stand first!
          const photoHits = raycaster.intersectObjects(this.photoHitMeshes, true);
          if (photoHits.length > 0 && this.callbacks.onPhotoClick) {
            this.setCameraPreset('photo');
            this.callbacks.onPhotoClick();
            return;
          }
          // Check click on the luxury gift box
          const giftHits = raycaster.intersectObjects(this.miniGifts, true);
          if (giftHits.length > 0 && this.callbacks.onGiftClick) {
            this.callbacks.onGiftClick(0);
          }
        }
      }
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.radiusSpring.target = Math.max(4.0, Math.min(14.0, this.radiusSpring.target + e.deltaY * 0.0055));
      },
      { passive: false }
    );
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(300, parent.clientWidth);
    const h = Math.max(300, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _startLoop() {
    let last = performance.now();
    const dummy = new THREE.Object3D();

    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      this.time += dt;

      // 1. Real 2nd-order spring physics for card opening & ribbon unsealing
      const prevOpen = this.openProgress;
      const prevSeal = this.sealSpring.value;
      const openVal = this.openSpring.step(dt);
      const sealVal = this.sealSpring.step(dt);
      this.openProgress = Math.max(0, Math.min(1, openVal));

      if (Math.abs(openVal - prevOpen) > 0.00015 || Math.abs(sealVal - prevSeal) > 0.00015) {
        this._applyOpenPose(openVal, sealVal);
        if (this.callbacks.onOpenProgress) this.callbacks.onOpenProgress(this.openProgress);
      }

      // 2. Inertial coasting + silky spring-damped 360deg camera
      if (!this.isDragging) {
        const decay = Math.pow(0.90, dt * 60);
        if (Math.abs(this.inertiaTheta) > 0.0001 || Math.abs(this.inertiaPhi) > 0.0001) {
          this.thetaSpring.target += this.inertiaTheta * (dt * 60) * 0.5;
          this.phiSpring.target = Math.max(
            0.32,
            Math.min(1.42, this.phiSpring.target + this.inertiaPhi * (dt * 60) * 0.5)
          );
          this.inertiaTheta *= decay;
          this.inertiaPhi *= decay;
        } else if (this.autoDrift && !this.reducedMotion) {
          this.thetaSpring.target += Math.sin(this.time * 0.28) * 0.00048;
        }
      }

      const theta = this.thetaSpring.step(dt);
      const phi = this.phiSpring.step(dt);
      const radius = this.radiusSpring.step(dt);
      const tx = this.targetXSpring.step(dt);
      const ty = this.targetYSpring.step(dt);
      const tz = this.targetZSpring.step(dt);

      const sinPhi = Math.sin(phi);
      this.camera.position.set(
        tx + radius * sinPhi * Math.sin(theta),
        ty + radius * Math.cos(phi),
        tz + radius * sinPhi * Math.cos(theta)
      );
      this.camera.lookAt(tx, ty, tz);

      // 3. Natural airflow candle blow-out + realistic cooling glowing ember + continuous curling smoke!
      const windVal = Math.max(0, this.windSpring.step(dt));
      if (this.openProgress > 0.7 && !this.allBlown && windVal > 0.34) {
        this.blowAccumulator += dt * (0.8 + windVal * 1.55);
        for (let i = 0; i < 5; i++) {
          if (this.candlesLit[i] && this.blowAccumulator > 0.22 + i * 0.18) {
            this.candlesLit[i] = 0;
            this.candleEmberHeat[i] = 1.0;
            this._spawnCandleSmoke(this.candleTips[i], 6);
          }
        }
        if (this.candlesLit.every((v) => v === 0)) {
          this.allBlown = true;
          this.launchConfetti();
          // Gently pull back camera to admire rising smoke wisps & floating metallic gold-leaf confetti
          this._setCamSpring(0.18, 1.04, 8.2, 0, 1.55, 2.05);
          if (this.callbacks.onCandlesBlown) this.callbacks.onCandlesBlown();
        }
      }

      let litSum = 0;
      this.flameMats.forEach((m, i) => {
        const target = this.openProgress > 0.55 ? this.candlesLit[i] : 0;
        this.candleLitAmount[i] += (target - this.candleLitAmount[i]) * Math.min(1, dt * 8.5);
        litSum += this.candleLitAmount[i];
        m.uniforms.uTime.value = this.time;
        m.uniforms.uWind.value = windVal;
        m.uniforms.uLit.value = this.candleLitAmount[i];

        // Glowing red-orange wick ember cools smoothly over ~2.6s while trailing thin smoke wisps!
        if (this.candleEmberHeat[i] > 0.01) {
          this.candleEmberHeat[i] = Math.max(0, this.candleEmberHeat[i] - dt * 0.36);
          if (this.emberMats[i]) {
            this.emberMats[i].emissiveIntensity = this.candleEmberHeat[i] * 3.8;
          }
          if (Math.random() < dt * 7.5 * this.candleEmberHeat[i]) {
            this._spawnCandleSmoke(this.candleTips[i], 1);
          }
        } else if (this.emberMats[i]) {
          this.emberMats[i].emissiveIntensity = 0;
        }
      });

      // Multi-octave natural candlelight pool on cake & cotton cardstock
      const flicker =
        0.92 +
        0.045 * Math.sin(this.time * 9.8) +
        0.03 * Math.cos(this.time * 18.4) +
        0.015 * Math.sin(this.time * 27.1);
      const lightModeScale = this.isLightMode ? 0.52 : 1.0;
      this.candleLight.intensity =
        (litSum / 5) * 3.6 * lightModeScale * flicker * Math.max(0, (this.openProgress - 0.5) * 2);

      // 4. Gentle multi-harmonic air-current balloon sway (natural, calm, never bouncy)
      if (!this.reducedMotion) {
        this.balloons.forEach((b) => {
          const swayY = Math.sin(this.time * 0.92 + b.phase) * 0.042 + Math.cos(this.time * 0.51 + b.phase) * 0.018;
          const swayX = Math.sin(this.time * 0.64 + b.phase * 1.3) * 0.024;
          b.mesh.position.y = b.basePos.y + swayY;
          b.mesh.position.x = b.basePos.x + swayX;
          b.mesh.rotation.z = Math.sin(this.time * 0.75 + b.phase) * 0.035;
        });
      }

      // 5. Calm drifting studio dust motes
      if (!this.reducedMotion && this.ambientPoints) {
        const ambPos = this.ambientPoints.geometry.attributes.position.array;
        for (let i = 0; i < ambPos.length; i += 3) {
          ambPos[i + 1] += dt * 0.08;
          if (ambPos[i + 1] > 6.2) ambPos[i + 1] = 0.2;
        }
        this.ambientPoints.geometry.attributes.position.needsUpdate = true;
      }

      // 6. Real curling laminar-to-turbulent smoke wisps
      const smokePos = this.smokePoints.geometry.attributes.position.array;
      const smokeAlphas = this.smokePoints.geometry.attributes.aAlpha.array;
      const smokeSizes = this.smokePoints.geometry.attributes.aSize.array;
      let anySmoke = false;
      this.smokeParticles.forEach((p, idx) => {
        if (!p.active) return;
        anySmoke = true;
        p.age += dt;
        const u = p.age / p.maxAge;
        if (u >= 1) {
          p.active = false;
          smokePos[idx * 3 + 1] = -999;
          smokeAlphas[idx] = 0;
        } else {
          // Curl increases gradually as smoke rises & cools
          const curl = u * 0.26;
          p.x += (p.vx + Math.sin(this.time * 2.1 + p.seed + u * 5.0) * curl) * dt;
          p.y += p.vy * (1 - u * 0.35) * dt;
          p.z += (p.vz + Math.cos(this.time * 1.8 + p.seed + u * 4.2) * curl) * dt;

          smokePos[idx * 3] = p.x;
          smokePos[idx * 3 + 1] = p.y;
          smokePos[idx * 3 + 2] = p.z;
          // Smooth bell curve alpha fade-in then silky dissipation
          smokeAlphas[idx] = Math.sin(Math.min(1, u * 4.0) * (Math.PI / 2)) * Math.pow(1 - u, 1.5);
          smokeSizes[idx] = 0.09 + u * 0.42;
        }
      });
      if (anySmoke) {
        this.smokePoints.geometry.attributes.position.needsUpdate = true;
        this.smokePoints.geometry.attributes.aAlpha.needsUpdate = true;
        this.smokePoints.geometry.attributes.aSize.needsUpdate = true;
      }

      // 7. Aerodynamic fluttering metallic gold-leaf confetti
      let anyConfetti = false;
      this.confettiData.forEach((c, idx) => {
        if (!c.active) return;
        anyConfetti = true;
        c.flutterPhase += dt * c.flutterSpeed;

        // Gravity + strong air drag + gentle gliding flutter
        c.vel.y = Math.max(-1.45, c.vel.y - 4.4 * dt);
        const horizDrag = Math.exp(-c.drag * dt);
        c.vel.x *= horizDrag;
        c.vel.z *= horizDrag;

        c.pos.x += (c.vel.x + Math.sin(c.flutterPhase) * 0.32) * dt;
        c.pos.y += c.vel.y * dt;
        c.pos.z += (c.vel.z + Math.cos(c.flutterPhase * 0.85) * 0.32) * dt;

        c.rot.x += c.vRot.x * dt * 0.7;
        c.rot.y += c.vRot.y * dt * 0.7;
        c.rot.z += c.vRot.z * dt * 0.7;

        const onCard = Math.abs(c.pos.x) < 2.08 && c.pos.z > 0.05 && c.pos.z < 5.35;
        const floorY = onCard ? 0.068 : 0.008;
        if (c.pos.y <= floorY) {
          c.pos.y = floorY;
          c.vel.set(0, 0, 0);
          c.vRot.set(0, 0, 0);
          c.rot.x = Math.PI / 2;
          c.active = false;
        }

        dummy.position.copy(c.pos);
        dummy.rotation.copy(c.rot);
        dummy.updateMatrix();
        this.confettiMesh.setMatrixAt(idx, dummy.matrix);
      });
      if (anyConfetti) this.confettiMesh.instanceMatrix.needsUpdate = true;

      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
