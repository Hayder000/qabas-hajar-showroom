import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { STUDIO_PRODUCTS } from './studio-variants.mjs';

const ROOT_DIR = process.cwd();
const OUT_PRODUCTS_DIR = path.join(ROOT_DIR, 'public', 'images', 'products');
const HERO_IMAGE_PATH = path.join(ROOT_DIR, 'public', 'images', 'hero-showroom.webp');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.hdr': 'application/octet-stream',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
};

function createStaticServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const cleanPath = decodeURIComponent(reqUrl.pathname);

    if (cleanPath === '/studio.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(STUDIO_HTML);
      return;
    }

    let filePath = null;
    if (cleanPath.startsWith('/node_modules/')) {
      filePath = path.join(ROOT_DIR, cleanPath.slice(1));
    } else {
      filePath = path.join(ROOT_DIR, 'public', cleanPath.replace(/^\/+/, ''));
    }

    const resolved = path.resolve(filePath);
    if (
      !resolved.startsWith(ROOT_DIR) ||
      !fs.existsSync(resolved) ||
      fs.statSync(resolved).isDirectory()
    ) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cross-Origin-Opener-Policy': 'same-origin',
    });
    fs.createReadStream(resolved).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

const STUDIO_HTML = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; padding: 0; overflow: hidden; background: #ECEAE4; }
      canvas { display: block; width: 100vw; height: 100vh; }
    </style>
    <script type="importmap">
      {
        "imports": {
          "three": "/node_modules/three/build/three.module.js",
          "three/addons/": "/node_modules/three/examples/jsm/"
        }
      }
    </script>
  </head>
  <body>
    <script type="module">
      import * as THREE from 'three';
      import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
      import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
      import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

      const WIDTH = 1000;
      const HEIGHT = 1200;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(WIDTH, HEIGHT, false);
      renderer.setPixelRatio(1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      document.body.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#ECEAE4');

      const camera = new THREE.PerspectiveCamera(32, WIDTH / HEIGHT, 0.05, 100);

      // Shared studio HDRI
      const pmrem = new THREE.PMREMGenerator(renderer);
      const hdrTex = await new RGBELoader().loadAsync('/hdri/studio_small_09_1k.hdr');
      const envMap = pmrem.fromEquirectangular(hdrTex).texture;
      scene.environment = envMap;
      scene.environmentIntensity = 0.95;
      hdrTex.dispose();
      pmrem.dispose();

      // Ground studio pedestal shadow plane
      const shadowGeo = new THREE.PlaneGeometry(18, 18);
      const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16 });
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0;
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      // Consistent key + rim lighting paired with studio HDRI
      const keyLight = new THREE.DirectionalLight('#fff8ed', 1.45);
      keyLight.position.set(3.2, 5.2, 3.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.radius = 4;
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight('#eef2f6', 0.45);
      fillLight.position.set(-3.5, 2.4, -2.5);
      scene.add(fillLight);

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/decoders/draco/');
      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      let currentRoot = null;
      const originalMaterialStates = new Map();

      function frameObject(obj, azimuthDeg, elevationDeg, fillScale = 1.15) {
        const box = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        // Ground on y=0 and center horizontally
        obj.position.x -= center.x;
        obj.position.z -= center.z;
        obj.position.y -= box.min.y;

        const groundedBox = new THREE.Box3().setFromObject(obj);
        const groundedCenter = new THREE.Vector3();
        groundedBox.getCenter(groundedCenter);

        const maxDim = Math.max(size.x, size.y * 0.94, size.z);
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        const aspect = camera.aspect;
        const distVertical = (size.y / 2) / Math.tan(fovRad / 2);
        const fovH = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);
        const projectedWidth = Math.hypot(size.x * Math.cos(THREE.MathUtils.degToRad(azimuthDeg)), size.z * Math.sin(THREE.MathUtils.degToRad(azimuthDeg))) + Math.max(size.x, size.z) * 0.25;
        const distHorizontal = (projectedWidth / 2) / Math.tan(fovH / 2);
        const dist = Math.max(distVertical, distHorizontal, maxDim * 1.45) * fillScale;

        const az = THREE.MathUtils.degToRad(azimuthDeg);
        const el = THREE.MathUtils.degToRad(elevationDeg);
        const target = new THREE.Vector3(0, groundedCenter.y * 0.96, 0);

        camera.position.set(
          target.x + dist * Math.cos(el) * Math.sin(az),
          target.y + dist * Math.sin(el),
          target.z + dist * Math.cos(el) * Math.cos(az),
        );
        camera.lookAt(target);

        const shadowExtent = Math.max(size.x, size.z, 2) * 1.6;
        keyLight.shadow.camera.left = -shadowExtent;
        keyLight.shadow.camera.right = shadowExtent;
        keyLight.shadow.camera.top = shadowExtent;
        keyLight.shadow.camera.bottom = -shadowExtent;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 20;
        keyLight.shadow.camera.updateProjectionMatrix();
      }

      window.__studioReady = true;

      window.__loadModel = async (slug, azimuthDeg, elevationDeg) => {
        if (currentRoot) {
          scene.remove(currentRoot);
          currentRoot = null;
          originalMaterialStates.clear();
        }
        const gltf = await gltfLoader.loadAsync('/models/' + slug + '.glb');
        currentRoot = gltf.scene;
        currentRoot.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const mat of mats) {
              if (!mat || originalMaterialStates.has(mat.uuid)) continue;
              originalMaterialStates.set(mat.uuid, {
                color: mat.color ? mat.color.clone() : null,
                roughness: mat.roughness,
                name: mat.name || '',
              });
            }
          }
        });
        scene.add(currentRoot);
        frameObject(currentRoot, azimuthDeg, elevationDeg, 1.36);
      };

      window.__applyVariantAndCapture = async (variant, bgHex = '#ECEAE4', width = WIDTH, height = HEIGHT, azOverride = null) => {
        if (width !== renderer.domElement.width || height !== renderer.domElement.height) {
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        }
        scene.background = new THREE.Color(bgHex);
        if (azOverride !== null && currentRoot) {
          frameObject(currentRoot, azOverride, 12, 1.34);
        }
        currentRoot.traverse((child) => {
          if (!child.isMesh) return;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const mat of mats) {
            const orig = originalMaterialStates.get(mat.uuid);
            if (!orig || !mat.color) continue;
            if (orig.name.includes('opal_diffuser')) continue;
            if (variant.metalHex && orig.name.includes('primary_metal')) {
              mat.color.set(variant.metalHex);
            } else {
              mat.color.copy(orig.color).multiply(new THREE.Color(variant.tintHex || '#ffffff'));
            }
            if (typeof orig.roughness === 'number') {
              mat.roughness = THREE.MathUtils.clamp(orig.roughness * (variant.roughnessMul || 1), 0.08, 1.0);
            }
            mat.needsUpdate = true;
          }
        });
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      };
    </script>
  </body>
</html>`;

async function main() {
  fs.mkdirSync(OUT_PRODUCTS_DIR, { recursive: true });
  const { server, port } = await createStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/studio.html`;

  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1200 } });
    page.on('pageerror', (err) => {
      console.error('Studio browser error:', err.message);
    });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__studioReady === true, { timeout: 30000 });

    for (const product of STUDIO_PRODUCTS) {
      const productDir = path.join(OUT_PRODUCTS_DIR, product.slug);
      fs.mkdirSync(productDir, { recursive: true });

      await page.evaluate(
        async ({ slug, az, el }) => {
          await window.__loadModel(slug, az, el);
        },
        { slug: product.slug, az: product.azimuthDeg, el: product.elevationDeg },
      );

      for (const variant of product.variants) {
        const dataUrl = await page.evaluate(
          async (v) => window.__applyVariantAndCapture(v, '#ECEAE4', 1000, 1200),
          variant,
        );
        const pngBuf = Buffer.from(dataUrl.split(',')[1], 'base64');

        const posterPath = path.join(productDir, `${variant.id}-poster.webp`);
        const thumbPath = path.join(productDir, `${variant.id}-thumb.webp`);

        await sharp(pngBuf).webp({ quality: 88 }).toFile(posterPath);
        await sharp(pngBuf).resize(560, 672).webp({ quality: 82 }).toFile(thumbPath);
      }

      // Capture dedicated square hero spotlight image for flagship chair
      if (product.slug === 'mid_century_lounge_chair') {
        const heroDataUrl = await page.evaluate(
          async (v) => window.__applyVariantAndCapture(v, '#ECEAE4', 1200, 1200, 42),
          product.variants[0],
        );
        const heroPng = Buffer.from(heroDataUrl.split(',')[1], 'base64');
        await sharp(heroPng).webp({ quality: 90 }).toFile(HERO_IMAGE_PATH);
        console.warn('Rendered flagship hero image: public/images/hero-showroom.webp');
      }

      console.warn(`Rendered ${product.variants.length} variants for ${product.slug}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
