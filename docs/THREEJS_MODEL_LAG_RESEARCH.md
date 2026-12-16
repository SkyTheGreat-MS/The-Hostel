# Three.js & React Three Fiber Model First-Appearance Stutter: Root Causes & Production Mitigations

> **Scope & Methodology:** This document traces why Three.js / WebGL / React Three Fiber (R3F) applications experience noticeable frame hitches immediately before or when character `.glb` models first become visible, and how production WebGL games eliminate them. Every technical claim is traced to primary sources: the installed `three@0.187.0` (`mrdoob/three.js`), `@react-three/drei@10.7.9`, and `three-stdlib` source files in this workspace, alongside Khronos WebGL / glTF / KTX specifications, MDN WebGL2 documentation, `zeux/meshoptimizer` documentation, Chromium/ANGLE documentation, and official Three.js / R3F / Drei documentation.

---

## Executive Summary

When a character `.glb` first enters the camera frustum or flips from `visible = false` to `visible = true`, a sudden 50–500+ ms frame spike is rarely caused by JavaScript traversal or React reconciliation alone. Even if the `.glb` was pre-fetched via `useGLTF.preload()`, Three.js's `WebGLRenderer` defers the heaviest CPU-to-GPU work until the **first actual draw call** of that mesh (`renderBufferDirect` → `setProgram`):

1. **Lazy GLSL Program Completion & ANGLE Driver Flush:** `gl.compileShader()` / `gl.linkProgram()` translate ESSL to native HLSL/MSL/SPIR-V via ANGLE, and `WebGLProgram.onFirstUse()` synchronously queries `gl.getProgramParameter(program, gl.LINK_STATUS)` and reflects active uniforms/attributes on first draw—forcing a pipeline stall if linking hasn't finished.
2. **Lazy Texture Upload & Mipmap Generation:** `WebGLTextures.uploadTexture()` (`gl.texStorage2D` + `gl.texSubImage2D` or `gl.texImage2D`, followed by `gl.generateMipmap()`) only runs when a material's textures are bound during rendering—**not** during `renderer.compile()`.
3. **Lazy VBO/VAO & Bone-Texture Creation:** Geometry `BufferAttribute` uploads (`WebGLGeometries.update`), VAO setup (`WebGLBindingStates.setup`), and `SkinnedMesh.skeleton.computeBoneTexture()` (`FloatType` `DataTexture` creation) all occur lazily on first draw.
4. **Shadow-Map & Light-Count Shader Recompilation:** `renderer.compile()` does **not** compile `MeshDepthMaterial` / `MeshDistanceMaterial` shadow-pass shaders in WebGL mode, and toggling `light.visible` changes `NUM_*_LIGHTS` macros across the entire scene, forcing global shader recompilation.

Higher-graphic WebGL games eliminate these hitches by combining **asset-pipeline compression** (`EXT_meshopt_compression` / `KHR_meshopt_compression` + `KHR_texture_basisu` KTX2 GPU-compressed textures), **asynchronous parallel shader precompilation** (`renderer.compileAsync()` + `KHR_parallel_shader_compile`), **explicit texture/bone-texture pre-upload** (`renderer.initTexture()`), **matching-state single-frame GPU warmup** behind loading screens, **fixed-light-count pooling**, and **`SkeletonUtils.clone()` object pools**.

---

## 1. Root Cause Mechanisms in WebGL, Three.js, and React Three Fiber

### 1.1 Network Fetch, Container Parsing, and Asset Decoding

Before Three.js even builds a scene graph, loading a `.glb` requires fetching the binary payload, parsing glTF JSON/buffers, decoding compressed geometry, and decoding images:

- **React `<Suspense>` + `useLoader` / `useGLTF` Waterfalls:** In React Three Fiber and `@react-three/drei`, `useGLTF` wraps `useLoader(GLTFLoader, path, ...)` (`node_modules/@react-three/drei/core/Gltf.js:26`). When a component calling `useGLTF` mounts without a prior `useGLTF.preload(path)` call, `useLoader` throws a Promise caught by `<Suspense>`, halting subtree mounting until network transfer and parsing complete ([R3F Loading Models](https://r3f.docs.pmnd.rs/tutorials/loading-models), [Drei `useGLTF`](https://drei.docs.pmnd.rs/loaders/gltf-use-gltf)).
- **Draco vs. Meshopt Geometry Decoding:**
  - `DRACOLoader` (`KHR_draco_mesh_compression`) decodes compressed mesh primitives via a `WorkerPool` (default `workerLimit = 4`) running `draco_decoder.wasm` (`node_modules/three/examples/jsm/loaders/DRACOLoader.js:76`). While worker-offloaded, Draco has higher CPU decode latency than Meshopt and only compresses mesh primitives—not animation keyframes ([Khronos `KHR_draco_mesh_compression`](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [Three.js `DRACOLoader`](https://threejs.org/docs/#examples/en/loaders/DRACOLoader)).
  - `three-stdlib`'s `GLTFLoader` (used by `@react-three/drei@10.7.9`) enables `DRACOLoader` and `MeshoptDecoder` in `useGLTF` by default (`node_modules/@react-three/drei/core/Gltf.js:9-24`), whereas `KTX2Loader` is **not** configured automatically and must be registered via `extendLoader`.
- **Image Decoding (`HTMLImageElement` vs. `ImageBitmapLoader`):**
  - Uncompressed PNG/JPEG textures embedded in `.glb` `bufferView`s must be decompressed from PNG/JPEG into raw RGBA pixel buffers.
  - Upstream `three@0.187.0` `GLTFLoader` selects `ImageBitmapLoader` (`createImageBitmap()`) whenever supported (excluding Safari `< 17` and Firefox `< 98`) to move image decoding off the main thread (`node_modules/three/examples/jsm/loaders/GLTFLoader.js:2686-2719`; [MDN `createImageBitmap`](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap)).
  - However, `three-stdlib`'s `GLTFLoader` (`node_modules/three-stdlib/loaders/GLTFLoader.js:1387-1390`) falls back to `TextureLoader` on all Safari user agents (`if (... || isSafari || ...)`), keeping decode on the main thread there. Even with `ImageBitmap`, standard PNG/JPEG textures still require full RGBA upload and mipmap generation on the GPU when first rendered.

### 1.2 Lazy GPU Texture Upload & Mipmap Generation

Even after `GLTFLoader` resolves, **no pixels are in VRAM** until `WebGLTextures.uploadTexture()` runs during a draw call (or via an explicit `renderer.initTexture()` call):

- **First-Render Upload Trigger:** During rendering, `WebGLRenderer.renderBufferDirect()` calls `setProgram()` (`node_modules/three/src/renderers/WebGLRenderer.js:1206`), which invokes `materials.refreshMaterialUniforms()` and `WebGLUniforms.upload(..., textures)` (`WebGLRenderer.js:2787, 2817`). That calls `WebGLTextures.setTexture2D()`, which finally invokes `uploadTexture()` when `textureProperties.__version !== texture.version` (`node_modules/three/src/renderers/webgl/WebGLTextures.js:614-636`).
- **WebGL2 Storage Allocation & Upload:** Inside `uploadTexture()` (`WebGLTextures.js:1387-1457`), Three.js uses `state.texStorage2D()` + `state.texSubImage2D()` (or `texImage2D()` for video/fallback) to transfer the full uncompressed RGBA image buffer across the CPU/GPU bus into VRAM.
- **Synchronous Mipmap Generation:** For glTF textures whose sampler uses mipmap filtering (`LinearMipmapLinearFilter`, the glTF default when `minFilter` is omitted), `GLTFLoader` sets `texture.generateMipmaps = !texture.isCompressedTexture && ...` (`node_modules/three/examples/jsm/loaders/GLTFLoader.js:3383`). On first upload, `uploadTexture()` calls `_gl.generateMipmap(textureType)` (`WebGLTextures.js:1453-1457`; [MDN `generateMipmap`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/generateMipmap)). Generating mipmaps for multiple 2K/4K PBR maps (`map`, `normalMap`, `roughnessMap`, `metalnessMap`, `emissiveMap`, `aoMap`) on a character's first visible frame produces an immediate GPU queue spike.
- **`SkinnedMesh` Bone Texture Creation:** On the first draw of any `SkinnedMesh`, `setProgram()` checks `if (skeleton.boneTexture === null) skeleton.computeBoneTexture()` (`WebGLRenderer.js:2707-2709`). `Skeleton.computeBoneTexture()` allocates a `FloatType` `RGBAFormat` `DataTexture` sized to hold `4` RGBA pixels per bone matrix (`node_modules/three/src/objects/Skeleton.js:261-284`) and uploads it via `setTexture2D`.
- **Crucial Limitation of `renderer.compile()`:** `WebGLRenderer.compile()` (`WebGLRenderer.js:1400-1503`) calls `prepareMaterial()` → `getProgram()`, which **never** invokes `WebGLMaterials.refreshMaterialUniforms()`, `WebGLUniforms.upload()`, or `textures.setTexture2D()`. Therefore, `renderer.compile()` alone **does not upload any character textures or bone textures to the GPU**.

### 1.3 Synchronous GLSL Compilation, ANGLE Translation, and `gl.linkProgram()` Stalls

WebGL delivers shaders as OpenGL ES Shading Language (ESSL) source strings at runtime rather than precompiled GPU binaries ([Chromium / ANGLE WebGL Architecture](https://chromium.googlesource.com/angle/angle/+/main/README.md)):

- **ANGLE Translation & Native Driver Compilation:** In Chrome/Edge/Firefox on Windows and macOS, WebGL passes shader source through **ANGLE**, which translates ESSL into the OS backend (HLSL/DXBC/DXIL for D3D11/D3D12, MSL for Metal, or SPIR-V/GLSL for Vulkan/OpenGL). The native GPU driver then performs optimization, register allocation, and ISA codegen.
- **Why `gl.compile()` Still Leaves a First-Draw Stall (`onFirstUse`):**
  - When Three.js creates a `WebGLProgram` (`node_modules/three/src/renderers/webgl/WebGLProgram.js:800-820`), it runs `gl.compileShader()` and `gl.linkProgram()`, and intentionally **defers** calling `gl.getProgramParameter(program, gl.LINK_STATUS)` until `onFirstUse()` is triggered by `program.getUniforms()` or `program.getAttributes()` (`WebGLProgram.js:822-949`).
  - That lazy check happens inside `setProgram()` (`WebGLRenderer.js:2585`: `const p_uniforms = program.getUniforms()`). Calling `gl.getProgramParameter(..., gl.LINK_STATUS)` or `getShaderParameter` / `getProgramInfoLog` forces the browser's GPU process and driver to **block synchronously until shader linking completes** ([MDN WebGL Best Practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)).
  - If `renderer.compile(scene, camera)` was called right before the first render—or skipped—calling `getUniforms()` on the very next frame hits an unfinished `linkProgram()` and freezes the main thread for tens to hundreds of milliseconds.
- **Volatile Shader Caches:** Browser and driver disk shader caches (e.g., ANGLE/D3D/Metal blob caches) are not guaranteed to persist across browser/driver updates or cache eviction, causing "cold start" compilation hitches for users even on repeat visits.

### 1.4 Shader Variant Explosion & Runtime Recompilation

In `WebGLPrograms.js` (`node_modules/three/src/renderers/webgl/WebGLPrograms.js:54-620`), Three.js generates a composite `programCacheKey` from dozens of material, geometry, renderer, and scene parameters. Whenever **any** parameter changes for an object/material, Three.js compiles and links a brand-new `WebGLProgram`:

| Trigger Category | Exact `WebGLPrograms.js` Parameters (`three@0.187.0`) | Why It Causes Mid-Game Stutter |
|---|---|---|
| **Active Light Counts** | `numSunLights`, `numDirLights`, `numPointLights`, `numSpotLights`, `numSpotLightMaps`, `numRectAreaLights`, `numHemiLights` (`ll. 349–356`) | `projectObject()` skips `object.visible === false` lights (`WebGLRenderer.js:1875`). Toggling a light's `visible` property or mounting/unmounting a `<pointLight>` changes `lights.state.version` (`WebGLLights.js:545`), forcing **every lit material in the scene** to recompile with new `NUM_*_LIGHTS` unrolled loops (`WebGLProgram.js:214-234, 272`). |
| **Shadow-Casting Lights** | `shadowMapEnabled`, `shadowMapType`, `numSunLightShadows`, `numDirLightShadows`, `numPointLightShadows`, `numSpotLightShadows` (`ll. 357–373`) | Adding/enabling a shadow-casting light (or toggling its `visible` / `castShadow`) invalidates shader variants across all `receiveShadow` meshes. |
| **Skinning & Morph Targets** | `skinning` (`USE_SKINNING`), `morphTargets`, `morphNormals`, `morphColors`, `morphTargetsCount`, `morphTextureStride` (`ll. 339–347, 538–544`) | Character `SkinnedMesh` rigs (and facial morph targets) require distinct shader programs from static meshes and from non-morph meshes. |
| **Geometry & Texture Channels** | `vertexTangents`, `vertexNormals`, `vertexColors`, `vertexAlphas`, `mapUv`..`alphaMapUv`, `vertexUv1s..3s`, `packedNormalMap` (`ll. 282–333`) | Sub-meshes inside a single character GLB (e.g., eyes with `emissiveMap`, hair with `alphaTest` / `DoubleSide`, skin with `normalMap`) each generate separate program keys. |
| **Environment / PMREM & Fog** | `envMap`, `envMapMode`, `envMapPMREM`, `envMapMaxLod`, `envMapSize`, `fog`, `useFog`, `fogExp2` (`ll. 222–226, 324–326`) | Applying or changing `scene.environment` / `material.envMap` or switching render targets changes `envMapPMREM` / `outputColorSpace` / `toneMapping`. |
| **Render Target ColorSpace & ToneMapping** | `outputColorSpace`, `toneMapping` (`WebGLPrograms.js:179–189, 217`; `WebGLRenderer.js:2334–2358`) | `getProgramVariant()` keys on `program.id + ',' + colorSpace + ',' + toneMapping`. Rendering to an offscreen `WebGLRenderTarget` (`NoToneMapping`, `workingColorSpace`) compiles a **different** variant than rendering to the main canvas (`ACESFilmicToneMapping`, `SRGBColorSpace`). |
| **`onBeforeCompile` & `customProgramCacheKey`** | `customProgramCacheKey: material.customProgramCacheKey()` (`WebGLPrograms.js:395`) | `Material.prototype.customProgramCacheKey()` defaults to `this.onBeforeCompile.toString()` (`Material.js:544-547`). Creating inline arrow functions with differing code or mutating shader defines without overriding `customProgramCacheKey()` causes either duplicate shader compilations or cache collisions. |
| **Transparent Double-Pass Flip** | `material.transparent === true && material.side === DoubleSide && material.forceSinglePass === false` (`WebGLRenderer.js:2178-2189`) | Renders back faces then front faces, compiling **two** shader variants (`FLIP_SIDED` vs. front-side) per material. |

### 1.5 Shadow-Map Shader Variants (`WebGLShadowMap`)

A frequently overlooked source of character spawn stutter is `WebGLShadowMap` (`node_modules/three/src/renderers/webgl/WebGLShadowMap.js`):

- When `renderer.shadowMap.enabled` is `true` and a character mesh has `castShadow = true`, `WebGLShadowMap.render()` draws the character into each shadow-casting light's depth target using `_depthMaterial` (`MeshDepthMaterial`) or `_distanceMaterial` (`MeshDistanceMaterial`, for `PointLight`), or per-material cloned variants if `alphaTest`, `displacementMap`, or `clipShadows` are active (`WebGLShadowMap.js:431-518`).
- Because `_depthMaterial` / `_distanceMaterial` are internal to `WebGLShadowMap`, **they are NOT in the scene graph traversed by `WebGLRenderer.compile()`** (`WebGLRenderer.js:1458` only runs `shadowMap.render` during `compile()` when `_nodesHandler !== null`, i.e., WebGPU/NodeMaterial mode—not standard WebGL).
- Consequently, the skinned depth/distance shader variants (`USE_SKINNING` + `USE_MORPHTARGETS` on `MeshDepthMaterial` / `MeshDistanceMaterial`) compile **for the very first time** when the character enters a shadow-casting light's frustum.

### 1.6 Lazy Geometry VBO/EBO & VAO Creation

Before the first draw of a mesh, `WebGLObjects.update()` (`node_modules/three/src/renderers/webgl/WebGLObjects.js:5-62`) calls `geometries.update(buffergeometry)`, which uploads every `BufferAttribute` (`position`, `normal`, `uv`, `tangent`, `skinIndex`, `skinWeight`) via `attributes.update(..., gl.ARRAY_BUFFER)` (`WebGLGeometries.js:73-85`). `WebGLBindingStates.setup()` (`WebGLBindingStates.js:13-50`) then allocates a `WebGLVertexArrayObject` (`gl.createVertexArray()`), uploads the index buffer (`gl.ELEMENT_ARRAY_BUFFER`), and binds all attribute pointers. None of this executes during `renderer.compile()`.

### 1.7 `frustumCulled` and `SkinnedMesh` Bounding-Volume Mechanics

- **Why Stutter Fires "When Looking Toward" a Character:** In `WebGLRenderer.projectObject()` (`WebGLRenderer.js:1875, 1927`), meshes are skipped if `object.visible === false` OR if `object.frustumCulled && !object.intersectsFrustum(frustum)`. Similarly, `WebGLShadowMap.renderObject()` (`WebGLShadowMap.js:528`) skips `castShadow` meshes outside the shadow camera's `_frustum`.
  - If a character spawns behind the camera, behind a wall outside the frustum, or with `visible = false`, **zero** textures, VAOs, bone textures, or shadow-map shaders are uploaded for it—until the exact frame the player rotates the camera to look at it (or `visible` flips `true`).
- **`SkinnedMesh` Bounding-Sphere Caveat:** `SkinnedMesh.computeBoundingSphere()` (`node_modules/three/src/objects/SkinnedMesh.js:138-159`) evaluates vertex positions using `applyBoneTransform()` **only when `this.boundingSphere === null`** (typically in bind/rest pose), and is **not** automatically recomputed during animation. If an animation moves the character's limbs outside the rest-pose sphere, Three.js can falsely frustum-cull the character until the root sphere intersects the frustum—causing sudden pop-in alongside first-frame GPU upload unless `frustumCulled = false` or bounding spheres are updated/expanded.

---

## 2. How Higher-Graphic Three.js / WebGL Games Eliminate This Hitch

Production WebGL engines and high-craft Three.js / R3F games treat asset decoding, VRAM upload, and shader compilation as an explicit **pipeline warmup phase** rather than relying on lazy first-draw initialization.

### 2.1 Asset Compression: Meshopt + KTX2 / Basis Universal + Web Workers

1. **KTX 2.0 + Basis Universal Textures (`KHR_texture_basisu`):**
   - Instead of embedding PNG/JPEG textures that must be decoded to full 32-bit RGBA and mipmapped on the GPU via `gl.generateMipmap()`, production games encode textures into `.ktx2` containers with pre-generated mipmaps using Basis Universal **ETC1S** (ultra-small payload for albedo/emissive) or **UASTC** (high precision for normal/ORM maps) ([Khronos KTX 2.0 Spec](https://github.khronos.org/KTX-Specification/), [Khronos `KHR_texture_basisu`](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_texture_basisu)).
   - Three.js's `KTX2Loader` (`node_modules/three/examples/jsm/loaders/KTX2Loader.js:116-250`) detects GPU hardware support via `detectSupport(renderer)` and uses a `WorkerPool` running `basis_transcoder.wasm` to transcode off the main thread directly into native block-compressed formats (BC7/DXT on desktop, ASTC/ETC2 on mobile).
   - `WebGLTextures.uploadTexture()` uploads pre-mipmapped `CompressedTexture`s via `gl.compressedTexImage2D()` / `compressedTexSubImage2D()` (`WebGLTextures.js:1173-1201`), **completely bypassing `gl.generateMipmap()`** and cutting VRAM footprint by 4×–8× ([MDN `compressedTexImage2D`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/compressedTexImage2D)).
2. **Meshopt Geometry & Animation Compression (`EXT_meshopt_compression` / `KHR_meshopt_compression`):**
   - Unlike Draco (geometry-only), `meshoptimizer` (`gltfpack -c` / `gltf-transform meshopt`) compresses vertex attributes, indices, morph targets, and **skeletal animation keyframes** while optimizing vertex cache/overdraw ordering ([`zeux/meshoptimizer`](https://github.com/zeux/meshoptimizer)).
   - Its SIMD WASM `MeshoptDecoder` decodes at ~1–3 GB/s, making character `.glb` parsing dramatically faster than Draco or uncompressed float buffers.

### 2.2 Asynchronous Shader Compilation (`compileAsync` + `KHR_parallel_shader_compile`)

- **Using `KHR_parallel_shader_compile`:** This WebGL extension adds `COMPLETION_STATUS_KHR` (`0x91B1`), enabling browsers with background shader compilation threads (Chrome/Edge/Safari) to report whether `gl.compileShader()` / `gl.linkProgram()` has finished **without forcing a synchronous GPU flush** ([Khronos `KHR_parallel_shader_compile`](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/)).
- **`renderer.compileAsync(scene, camera, targetScene)`:** Added in Three.js r158 (`WebGLRenderer.js:1519-1577`), `compileAsync()` calls `this.compile(scene, camera, targetScene)` to kick off compilation/linking, then polls `program.isReady()` (which queries `gl.getProgramParameter(program, COMPLETION_STATUS_KHR)` when supported; `WebGLProgram.js:954-966`) via `setTimeout(..., 10)` until all shaders finish linking—resolving a `Promise` only when programs can be drawn without blocking ([Three.js `WebGLRenderer.compileAsync`](https://threejs.org/docs/#api/en/renderers/WebGLRenderer.compileAsync)).
- **Target-Scene Compilation for Streamed Characters:** When compiling a character prefab independently before adding it to the main scene, pass the main scene as `targetScene` (`await renderer.compileAsync(characterGroup, camera, mainScene)`) so `compile()` gathers the main scene's exact lights, shadows, and `scene.environment` (`WebGLRenderer.js:1410-1446`).

### 2.3 Explicit Texture, Bone-Texture, and Offscreen/Dummy-Render Warmup

Because `compile()` / `compileAsync()` only builds `WebGLProgram`s and does **not** upload textures, VBOs/VAOs, bone textures, or shadow-map depth shaders:

1. **Pre-upload Textures via `renderer.initTexture(texture)`:**
   - Traversing every loaded character's materials and calling `renderer.initTexture(tex)` (`WebGLRenderer.js:3627-3649`; [Three.js `WebGLRenderer.initTexture`](https://threejs.org/docs/#api/en/renderers/WebGLRenderer.initTexture)) forces `WebGLTextures.setTexture2D()` → `uploadTexture()` (including `texStorage2D`, `texSubImage2D`, and `generateMipmap()`) **on demand during loading**, rather than during the first gameplay frame.
   - To avoid a single-frame CPU/GPU burst when initializing dozens of textures, production engines **stagger `initTexture()` calls** across multiple loading frames (e.g., 1–2 textures per `requestAnimationFrame`) so the loading spinner/UI stays responsive.
   - Also call `skeleton.computeBoneTexture()` on every `SkinnedMesh` and `renderer.initTexture(skeleton.boneTexture)` so the float bone-matrix texture is allocated upfront.
2. **Why Drei `<Preload all />` Has Caveats:**
   - `@react-three/drei`'s `<Preload all />` (`node_modules/@react-three/drei/core/Preload.js:21-40`) temporarily forces `object.visible = true`, calls synchronous `gl.compile()`, and renders a `128×128` `CubeCamera` pass to force uploads, then restores `object.visible = false`.
   - **Limitations verified in source:**
     - `CubeCamera` renders into a `WebGLCubeRenderTarget` (`_currentRenderTarget !== null`), which sets `outputColorSpace = ColorManagement.workingColorSpace` and `toneMapping = NoToneMapping` (`WebGLRenderer.js:2405, 2418-2420`)—meaning `getProgramVariant()` will **still** compile a separate program variant on the first render to the main canvas when `ACESFilmicToneMapping` / `SRGBColorSpace` is active!
     - `Preload` runs only once on mount (`useLayoutEffect(..., [])`), missing dynamically mounted or conditionally rendered characters, and uses synchronous `gl.compile` rather than `compileAsync`.
3. **Production Warmup Render Pattern (Matching-State Single-Frame Pass):**
   - To force `onFirstUse()`, VAOs, textures, bone textures, PMREM `envMap`, **and** shadow-map depth/distance shaders in the exact production pipeline state:
     1. Ensure all pooled characters, lights (at `intensity: 0` if inactive), and `scene.environment` are present in `scene`.
     2. Temporarily set `visible = true` and `frustumCulled = false` on hidden character rigs (keeping `material.visible = true`; optionally setting `opacity = 0.001` or hiding behind a full-screen loading curtain / fade-in overlay).
     3. Run `await renderer.compileAsync(scene, camera)` so ANGLE finishes background shader linking before the draw call.
     4. Execute **one real `renderer.render(scene, camera)`** to the main framebuffer (`_currentRenderTarget === null`, matching `toneMapping` and `outputColorSpace`)—or through the active post-processing `EffectComposer`—while covered by the loading screen/fade.
     5. Restore `visible = false` (or move characters to an off-stage parking coordinate).

### 2.4 Preventing Runtime Shader Variant Thrashing

- **Never Toggle `light.visible` (or Conditionally Mount Lights) During Gameplay:** Keep every dynamic light mounted with `visible = true` from frame 0, and fade it in/out by modulating `light.intensity` (`0` → target). Because `WebGLLights.setup()` counts all visible lights regardless of `intensity` (`node_modules/three/src/renderers/webgl/WebGLLights.js:328-467`), `lights.state.version` remains constant and zero shader recompilations occur when a flashlight, candle, or reveal light turns on.
- **Unify `envMap` / PMREM & Fog:** Configure `scene.environment` (or shared PMREM cube map) and `scene.fog` once at scene startup before `compileAsync()` / warmup.
- **Proper `onBeforeCompile` + `customProgramCacheKey()`:** Whenever using `material.onBeforeCompile`, define a deterministic `customProgramCacheKey()` returning a key covering both the shader patch ID and any compile-time constants/defines (`Material.js:544-547`; [Three.js `Material.customProgramCacheKey`](https://threejs.org/docs/#api/en/core/Material.customProgramCacheKey)), and prefer `uniforms` over `#define` mutations for runtime visual changes.
- **Pre-Warm `castShadow` Skinned Meshes:** If a character uses `castShadow = true`, ensure its warmup render occurs while inside the shadow-casting light's frustum (or with `frustumCulled = false` on the character during warmup) so `WebGLShadowMap` compiles the skinned `MeshDepthMaterial` / `MeshDistanceMaterial` program upfront.

### 2.5 Pre-Cloning, Object Pooling, and `SkeletonUtils.clone()`

- **Avoid Runtime Mounting (`{showEnemy && <Character />}`):** Conditional JSX mounting triggers React fiber construction, `useMemo` cloning, and Three.js `Skeleton` / `AnimationMixer` setup mid-frame. Production games pre-instantiate a fixed pool of character rigs behind the loading screen.
- **Use `SkeletonUtils.clone()` for `SkinnedMesh` Rigs:** Standard `Object3D.clone(true)` shares the source `Skeleton` reference (`SkinnedMesh.copy` line 169: `this.skeleton = source.skeleton`), causing cloned characters to share bone arrays and `boneTexture`s. `SkeletonUtils.clone(source)` (`node_modules/three/examples/jsm/utils/SkeletonUtils.js:392-429`) clones the `Skeleton` and rebinds each `SkinnedMesh` to its own cloned `Bone` hierarchy while still sharing `BufferGeometry` and `Material` references (keeping GPU memory and shader caches shared).
- **Toggle `.visible` (After Warmup) or Park Off-Stage:** Once a pooled character has been warmed up in the main render pass, toggling `group.visible = true` (or moving it from a parking position into view with `frustumCulled = false`) requires **zero** shader compilations, **zero** texture uploads, and **zero** VAO allocations.

---

## 3. Diagnostic Mapping to `d:\The-Hostel`

Inspecting `package.json`, `public/models/`, `src/scene3d/Hostel3DViewport.tsx`, and `src/scene3d/Room4BScene.tsx` reveals several practices already working well alongside concrete gaps that explain first-appearance stutters:

### What the Codebase Already Does Right
- **Eager Fetching:** `Room4BScene.tsx` (`ll. 647–651`) calls `useGLTF.preload()` for `/models/hostel_floor.glb`, `/models/may_enraged.glb`, `/models/may_normal.glb`, `/models/nat_shaded.glb`, and `/models/golok_machete.glb?v=2` at module evaluation time.
- **Skinned Rig Culling Bypass:** `mayRig`, `balconyEnragedRig`, `mayNormalRig`, and `wellMayRig` set `mesh.frustumCulled = false` (`ll. 1497, 1540, 1562, 1602`), preventing animation pose changes from falsely culling limbs.
- **Light-Count Stability:** Dynamic encounter lights (`wellMayLightRef` at `l. 5368`, `mayRevealLightRef` at `l. 5832`) stay mounted and modulate `.intensity` rather than toggling `.visible` or conditionally mounting `<pointLight>` nodes.
- **Startup Precompile Sweep:** `Room4BScene.tsx` (`ll. 1944–1982`) flips `mayDoorGroup`, `balWrapper`, `balEnraged`, `balNormal`, and `wellMayGroup` to `visible = true` and runs `gl.compile(scene, camera)` inside a startup `useEffect`.

### Remaining Gaps Causing First-Appearance Hitches
1. **Large Uncompressed GLBs Without KTX2 Textures (`public/models/`):**
   - Character and environment payloads are large (`hostel_floor.glb` 24.51 MB, `may_normal.glb` 14.25 MB, `nat.glb` 12.95 MB, `may_enraged.glb` 10.26 MB, `nat_shaded.glb` 9.78 MB, `may_enraged_shaded.glb` 7.19 MB), and `useGLTF` is called without a `KTX2Loader` passed via `extendLoader`. Uncompressed PNG/JPEG textures inside these `.glb`s require synchronous `texStorage2D` / `texSubImage2D` uploads and `gl.generateMipmap()` calls on first draw.
2. **`gl.compile(scene, camera)` Leaves First-Draw GPU Work Unfinished (`Room4BScene.tsx:1971`):**
   - Because `WebGLRenderer.compile()` does **not** call `onFirstUse()` (`gl.LINK_STATUS`), does **not** upload material textures (`WebGLTextures.uploadTexture`), does **not** upload geometry VBOs/VAOs (`WebGLObjects` / `WebGLBindingStates`), and does **not** call `skeleton.computeBoneTexture()`, all of those GPU allocations still happen on the **first frame a character rig is actually rendered** with `visible = true`.
   - Switching to `await gl.compileAsync(scene, camera)` (or running `gl.initTexture()` across character material maps + `skeleton.computeBoneTexture()` and executing one real `gl.render(scene, camera)` warmup pass behind `wakeFadeOpacity` / loading screen) eliminates the first-draw hitch. (Note also that `natGltf` / `golokGltf` groups should be included in the warmup visibility sweep if initially hidden or `castShadow = true`.)
3. **`Object3D.clone(true)` Instead of `SkeletonUtils.clone()` (`Room4BScene.tsx:1492, 1535, 1557, 1597`):**
   - `mayGltf.scene.clone(true)` and `mayNormalGltf.scene.clone(true)` use `Object3D.clone()`, which shares `Skeleton` objects across `mayRig` / `balconyEnragedRig` and `mayNormalRig` / `wellMayRig` (`SkinnedMesh.js:169`). Replacing `.clone(true)` with `SkeletonUtils.clone(...)` ensures independent `Skeleton` and `boneTexture` instances per character rig.
4. **Transparent + `onBeforeCompile` Considerations (`Room4BScene.tsx:1567–1582`):**
   - `mayNormalRig` sets `cm.transparent = true` (though `DoubleSide` isn't explicitly set unless inherited from the GLB material; if any GLB material is `DoubleSide` + `transparent`, Three.js compiles two shader variants per `WebGLRenderer.js:2178-2189`). Adding an explicit `customProgramCacheKey` if `onBeforeCompile` is ever parameterized avoids accidental shader cache misses/collisions.

---

## Primary Sources & References

- **Three.js (`three@0.187.0` / `mrdoob/three.js`)**
  - [`WebGLRenderer.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/WebGLRenderer.js) — `compile()` (`ll. 1400–1503`), `compileAsync()` (`ll. 1519–1577`), `projectObject()` (`ll. 1873–1960`), `renderObject()` / `DoubleSide` two-pass (`ll. 2168–2198`), `getProgram()` & `getProgramVariant()` (`ll. 2210–2359`), `setProgram()` & `boneTexture` (`ll. 2397–2713`), `initTexture()` (`ll. 3627–3649`).
  - [`WebGLPrograms.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLPrograms.js) — `getParameters()` & `getProgramCacheKey()` (`ll. 54–620`).
  - [`WebGLProgram.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLProgram.js) — `replaceLightNums()`, `unrollLoops()`, `gl.linkProgram()`, `onFirstUse()` (`LINK_STATUS`), and `COMPLETION_STATUS_KHR` (`0x91B1`) polling (`ll. 10–12, 214–292, 800–966`).
  - [`WebGLTextures.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLTextures.js) — `setTexture2D()` & `uploadTexture()` (`texStorage2D`, `texSubImage2D`, `texImage2D`, `compressedTexImage2D`, `generateMipmap`) (`ll. 614–647, 962–1467`).
  - [`WebGLShadowMap.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLShadowMap.js) — lazy `_depthMaterial` / `_distanceMaterial` & `renderObject()` frustum culling (`ll. 431–582`).
  - [`WebGLLights.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLLights.js) — `setup()` light counting and `state.version` (`ll. 221–548`).
  - [`WebGLObjects.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLObjects.js), [`WebGLGeometries.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLGeometries.js), [`WebGLBindingStates.js`](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLBindingStates.js) — lazy VBO/EBO/VAO creation.
  - [`SkinnedMesh.js`](https://github.com/mrdoob/three.js/blob/dev/src/objects/SkinnedMesh.js) & [`Skeleton.js`](https://github.com/mrdoob/three.js/blob/dev/src/objects/Skeleton.js) — `computeBoundingSphere()`, `copy()`, `computeBoneTexture()`.
  - [`Material.js`](https://github.com/mrdoob/three.js/blob/dev/src/materials/Material.js) — `onBeforeCompile()` and `customProgramCacheKey()` (`ll. 533–548`).
  - [`GLTFLoader.js`](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/loaders/GLTFLoader.js), [`KTX2Loader.js`](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/loaders/KTX2Loader.js), [`DRACOLoader.js`](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/loaders/DRACOLoader.js), [`SkeletonUtils.js`](https://github.com/mrdoob/three.js/blob/dev/examples/jsm/utils/SkeletonUtils.js).
  - Official Docs: [Three.js `WebGLRenderer`](https://threejs.org/docs/#api/en/renderers/WebGLRenderer), [Three.js `SkeletonUtils`](https://threejs.org/docs/#examples/en/utils/SkeletonUtils), [Three.js `KTX2Loader`](https://threejs.org/docs/#examples/en/loaders/KTX2Loader).
- **WebGL, Khronos, ANGLE, and MDN Specifications**
  - [Khronos `KHR_parallel_shader_compile` Extension Specification](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/)
  - [Khronos glTF 2.0 Specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) & [`KHR_texture_basisu` Extension](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_texture_basisu)
  - [Khronos KTX 2.0 Specification](https://github.khronos.org/KTX-Specification/)
  - [Meshoptimizer / `EXT_meshopt_compression`](https://github.com/zeux/meshoptimizer)
  - [ANGLE (Almost Native Graphics Layer Engine) — Chromium](https://chromium.googlesource.com/angle/angle/+/main/README.md)
  - [MDN WebGL Best Practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [`texImage2D`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texImage2D), [`compressedTexImage2D`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/compressedTexImage2D), [`generateMipmap`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/generateMipmap), [`createImageBitmap`](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap).
- **React Three Fiber & Drei (`@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`)**
  - Local source inspected: `node_modules/@react-three/drei/core/Gltf.js`, `Clone.js`, `Preload.js`; `node_modules/three-stdlib/loaders/GLTFLoader.js`.
  - Official Docs: [R3F Loading Models & `useLoader`](https://r3f.docs.pmnd.rs/tutorials/loading-models), [Drei `useGLTF`](https://drei.docs.pmnd.rs/loaders/gltf-use-gltf), [Drei `Preload`](https://drei.docs.pmnd.rs/misc/preload).
