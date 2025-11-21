# 各機能詳細

## 目次
1. [シェーダープログラミング詳細](#シェーダープログラミング詳細)
2. [テクスチャ処理詳細](#テクスチャ処理詳細)
3. [バッファ管理詳細](#バッファ管理詳細)
4. [フレームバッファ詳細](#フレームバッファ詳細)
5. [高度なレンダリング技法](#高度なレンダリング技法)
6. [パフォーマンス最適化](#パフォーマンス最適化)

---

## シェーダープログラミング詳細

### シェーダーの基礎

#### 頂点シェーダー (Vertex Shader)

頂点ごとに実行され、頂点座標の変換を担当します。

**基本構造**:
```glsl
#version 300 es

// 入力属性
in vec3 aPosition;    // 頂点座標
in vec3 aNormal;      // 法線
in vec2 aTexCoord;    // テクスチャ座標

// Uniform変数
uniform mat4 uModelViewMatrix;     // モデルビュー行列
uniform mat4 uProjectionMatrix;    // 投影行列
uniform mat3 uNormalMatrix;        // 法線行列

// 出力 (フラグメントシェーダーへ)
out vec3 vNormal;
out vec2 vTexCoord;
out vec3 vPosition;

void main() {
  // ワールド座標変換
  vec4 worldPosition = uModelViewMatrix * vec4(aPosition, 1.0);
  vPosition = worldPosition.xyz;

  // クリップ座標変換
  gl_Position = uProjectionMatrix * worldPosition;

  // 法線変換
  vNormal = normalize(uNormalMatrix * aNormal);

  // テクスチャ座標
  vTexCoord = aTexCoord;
}
```

**主な役割**:
1. 頂点座標変換 (モデル → ワールド → ビュー → クリップ)
2. ライティング計算 (Vertex Lighting)
3. テクスチャ座標計算
4. その他の頂点データ処理

#### フラグメントシェーダー (Fragment Shader)

ピクセルごとに実行され、最終的な色を決定します。

**基本構造**:
```glsl
#version 300 es
precision highp float;

// 頂点シェーダーからの入力
in vec3 vNormal;
in vec2 vTexCoord;
in vec3 vPosition;

// Uniform変数
uniform sampler2D uTexture;
uniform vec3 uLightPosition;
uniform vec3 uLightColor;
uniform vec3 uAmbientColor;

// 出力
out vec4 fragColor;

void main() {
  // テクスチャサンプリング
  vec4 texColor = texture(uTexture, vTexCoord);

  // ライティング計算
  vec3 normal = normalize(vNormal);
  vec3 lightDir = normalize(uLightPosition - vPosition);
  float diffuse = max(dot(normal, lightDir), 0.0);

  // 最終色
  vec3 ambient = uAmbientColor * 0.2;
  vec3 color = texColor.rgb * (ambient + uLightColor * diffuse);

  fragColor = vec4(color, texColor.a);
}
```

**主な役割**:
1. テクスチャサンプリング
2. ライティング計算 (Per-Pixel Lighting)
3. 色計算・合成
4. エフェクト適用

### シェーダープログラム管理

#### 完全な実装例

```typescript
interface ShaderSource {
  vertex: string;
  fragment: string;
}

class ShaderProgram {
  private gl: ExpoWebGLRenderingContext;
  private program: WebGLProgram | null = null;
  private uniforms: Map<string, WebGLUniformLocation> = new Map();
  private attributes: Map<string, number> = new Map();

  constructor(gl: ExpoWebGLRenderingContext, source: ShaderSource) {
    this.gl = gl;
    this.compile(source);
  }

  private compile(source: ShaderSource): void {
    const gl = this.gl;

    // 頂点シェーダーコンパイル
    const vertexShader = this.compileShader(gl.VERTEX_SHADER, source.vertex);
    if (!vertexShader) {
      throw new Error('Vertex shader compilation failed');
    }

    // フラグメントシェーダーコンパイル
    const fragmentShader = this.compileShader(
      gl.FRAGMENT_SHADER,
      source.fragment
    );
    if (!fragmentShader) {
      gl.deleteShader(vertexShader);
      throw new Error('Fragment shader compilation failed');
    }

    // プログラムリンク
    const program = gl.createProgram();
    if (!program) {
      throw new Error('Failed to create program');
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    // リンク確認
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      throw new Error(`Program linking failed: ${log}`);
    }

    this.program = program;

    // シェーダーは削除可能
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    // Uniform/Attribute情報を収集
    this.collectUniforms();
    this.collectAttributes();
  }

  private compileShader(type: number, source: string): WebGLShader | null {
    const gl = this.gl;
    const shader = gl.createShader(type);
    if (!shader) return null;

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      console.error(`Shader compilation failed:\n${log}\n${source}`);
      gl.deleteShader(shader);
      return null;
    }

    return shader;
  }

  private collectUniforms(): void {
    if (!this.program) return;

    const gl = this.gl;
    const count = gl.getProgramParameter(this.program, gl.ACTIVE_UNIFORMS);

    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(this.program, i);
      if (!info) continue;

      const location = gl.getUniformLocation(this.program, info.name);
      if (location) {
        this.uniforms.set(info.name, location);
      }
    }
  }

  private collectAttributes(): void {
    if (!this.program) return;

    const gl = this.gl;
    const count = gl.getProgramParameter(this.program, gl.ACTIVE_ATTRIBUTES);

    for (let i = 0; i < count; i++) {
      const info = gl.getActiveAttrib(this.program, i);
      if (!info) continue;

      const location = gl.getAttribLocation(this.program, info.name);
      this.attributes.set(info.name, location);
    }
  }

  use(): void {
    if (this.program) {
      this.gl.useProgram(this.program);
    }
  }

  // Uniform設定ヘルパー
  setUniform1f(name: string, value: number): void {
    const location = this.uniforms.get(name);
    if (location) {
      this.gl.uniform1f(location, value);
    }
  }

  setUniform3f(name: string, x: number, y: number, z: number): void {
    const location = this.uniforms.get(name);
    if (location) {
      this.gl.uniform3f(location, x, y, z);
    }
  }

  setUniformMatrix4fv(name: string, matrix: Float32Array): void {
    const location = this.uniforms.get(name);
    if (location) {
      this.gl.uniformMatrix4fv(location, false, matrix);
    }
  }

  getAttribute(name: string): number {
    return this.attributes.get(name) ?? -1;
  }

  dispose(): void {
    if (this.program) {
      this.gl.deleteProgram(this.program);
      this.program = null;
    }
    this.uniforms.clear();
    this.attributes.clear();
  }
}
```

**使用例**:
```typescript
const shader = new ShaderProgram(gl, {
  vertex: vertexShaderSource,
  fragment: fragmentShaderSource,
});

// 使用
shader.use();
shader.setUniformMatrix4fv('uModelViewMatrix', mvMatrix);
shader.setUniform3f('uLightPosition', 0, 10, 0);

const aPosition = shader.getAttribute('aPosition');
gl.enableVertexAttribArray(aPosition);
```

---

## テクスチャ処理詳細

### テクスチャローディング

#### 画像からのテクスチャ作成

```typescript
import { Asset } from 'expo-asset';

class TextureLoader {
  private gl: ExpoWebGLRenderingContext;

  constructor(gl: ExpoWebGLRenderingContext) {
    this.gl = gl;
  }

  async loadTexture(assetModule: number): Promise<WebGLTexture> {
    const gl = this.gl;

    // アセット読み込み
    const asset = Asset.fromModule(assetModule);
    await asset.downloadAsync();

    // テクスチャ作成
    const texture = gl.createTexture();
    if (!texture) {
      throw new Error('Failed to create texture');
    }

    gl.bindTexture(gl.TEXTURE_2D, texture);

    // 初期データ（1x1ピクセル）
    const pixel = new Uint8Array([255, 0, 255, 255]); // マゼンタ
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixel
    );

    // 画像読み込み
    const image = new Image();
    image.src = asset.localUri || asset.uri;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          image
        );

        // ミップマップ生成
        if (this.isPowerOfTwo(image.width) && this.isPowerOfTwo(image.height)) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR_MIPMAP_LINEAR
          );
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        }

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        resolve();
      };

      image.onerror = reject;
    });

    return texture;
  }

  private isPowerOfTwo(value: number): boolean {
    return (value & (value - 1)) === 0;
  }
}
```

#### キューブマップテクスチャ

```typescript
async loadCubeMap(faces: {
  px: number; // Positive X
  nx: number; // Negative X
  py: number; // Positive Y
  ny: number; // Negative Y
  pz: number; // Positive Z
  nz: number; // Negative Z
}): Promise<WebGLTexture> {
  const gl = this.gl;
  const texture = gl.createTexture();
  if (!texture) throw new Error('Failed to create texture');

  gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);

  const faceTargets = [
    { target: gl.TEXTURE_CUBE_MAP_POSITIVE_X, module: faces.px },
    { target: gl.TEXTURE_CUBE_MAP_NEGATIVE_X, module: faces.nx },
    { target: gl.TEXTURE_CUBE_MAP_POSITIVE_Y, module: faces.py },
    { target: gl.TEXTURE_CUBE_MAP_NEGATIVE_Y, module: faces.ny },
    { target: gl.TEXTURE_CUBE_MAP_POSITIVE_Z, module: faces.pz },
    { target: gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, module: faces.nz },
  ];

  for (const { target, module } of faceTargets) {
    const asset = Asset.fromModule(module);
    await asset.downloadAsync();

    const image = new Image();
    image.src = asset.localUri || asset.uri;

    await new Promise<void>((resolve) => {
      image.onload = () => {
        gl.texImage2D(target, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        resolve();
      };
    });
  }

  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  return texture;
}
```

### カメラテクスチャ統合

```typescript
import { Camera } from 'expo-camera';
import { GLView } from 'expo-gl';

// カメラテクスチャの使用
const setupCameraTexture = async (gl: ExpoWebGLRenderingContext) => {
  // カメラテクスチャ作成
  const cameraTexture = await GLView.createCameraTextureAsync(gl, {
    cameraRef: cameraRef.current,
  });

  // シェーダーで使用
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, cameraTexture);
  gl.uniform1i(uCameraTexture, 0);

  // レンダリングループ
  const render = () => {
    // カメラ画像を更新
    gl.bindTexture(gl.TEXTURE_2D, cameraTexture);

    // エフェクト適用して描画
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.endFrameEXP();

    requestAnimationFrame(render);
  };

  render();
};
```

---

## バッファ管理詳細

### Vertex Buffer Objects (VBO)

#### インターリーブバッファ

複数の属性を1つのバッファにまとめる効率的な方法:

```typescript
// インターリーブデータ: [x, y, z, nx, ny, nz, u, v, ...]
const createInterleavedBuffer = (gl: ExpoWebGLRenderingContext) => {
  const stride = 8 * Float32Array.BYTES_PER_ELEMENT; // 8要素/頂点

  const vertices = new Float32Array([
    // 位置(3)    法線(3)      UV(2)
    -1, -1, 0,    0, 0, 1,     0, 0,
     1, -1, 0,    0, 0, 1,     1, 0,
     1,  1, 0,    0, 0, 1,     1, 1,
    -1,  1, 0,    0, 0, 1,     0, 1,
  ]);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  // 位置属性
  const aPosition = 0;
  gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(aPosition);

  // 法線属性
  const aNormal = 1;
  gl.vertexAttribPointer(
    aNormal,
    3,
    gl.FLOAT,
    false,
    stride,
    3 * Float32Array.BYTES_PER_ELEMENT
  );
  gl.enableVertexAttribArray(aNormal);

  // UV属性
  const aTexCoord = 2;
  gl.vertexAttribPointer(
    aTexCoord,
    2,
    gl.FLOAT,
    false,
    stride,
    6 * Float32Array.BYTES_PER_ELEMENT
  );
  gl.enableVertexAttribArray(aTexCoord);

  return buffer;
};
```

### Uniform Buffer Objects (UBO)

複数のUniform変数を効率的に管理:

```typescript
// GLSL (シェーダー側)
/*
#version 300 es

layout(std140) uniform Matrices {
  mat4 projection;
  mat4 view;
  mat4 model;
};

layout(std140) uniform Material {
  vec4 diffuseColor;
  vec4 specularColor;
  float shininess;
};
*/

// TypeScript (アプリケーション側)
class UniformBufferManager {
  private gl: ExpoWebGLRenderingContext;
  private buffers: Map<string, WebGLBuffer> = new Map();

  constructor(gl: ExpoWebGLRenderingContext) {
    this.gl = gl;
  }

  createMatricesUBO(program: WebGLProgram): WebGLBuffer {
    const gl = this.gl;

    // std140レイアウト: 各mat4は16要素
    const data = new Float32Array(16 * 3); // projection + view + model

    const ubo = gl.createBuffer()!;
    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
    gl.bufferData(gl.UNIFORM_BUFFER, data, gl.DYNAMIC_DRAW);

    // バインディングポイント設定
    const blockIndex = gl.getUniformBlockIndex(program, 'Matrices');
    gl.uniformBlockBinding(program, blockIndex, 0);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);

    this.buffers.set('matrices', ubo);
    return ubo;
  }

  updateMatricesUBO(
    projection: Float32Array,
    view: Float32Array,
    model: Float32Array
  ): void {
    const gl = this.gl;
    const ubo = this.buffers.get('matrices');
    if (!ubo) return;

    const data = new Float32Array(16 * 3);
    data.set(projection, 0);
    data.set(view, 16);
    data.set(model, 32);

    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, data);
  }
}
```

---

## フレームバッファ詳細

### オフスクリーンレンダリング

```typescript
class RenderTarget {
  private gl: ExpoWebGLRenderingContext;
  private framebuffer: WebGLFramebuffer;
  private colorTexture: WebGLTexture;
  private depthRenderbuffer: WebGLRenderbuffer;
  public width: number;
  public height: number;

  constructor(
    gl: ExpoWebGLRenderingContext,
    width: number,
    height: number,
    options: {
      useDepth?: boolean;
      useStencil?: boolean;
      format?: number;
    } = {}
  ) {
    this.gl = gl;
    this.width = width;
    this.height = height;

    // フレームバッファ作成
    this.framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer);

    // カラーアタッチメント（テクスチャ）
    this.colorTexture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.colorTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      options.format || gl.RGBA,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.colorTexture,
      0
    );

    // 深度バッファ
    if (options.useDepth !== false) {
      this.depthRenderbuffer = gl.createRenderbuffer()!;
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.depthRenderbuffer);

      const depthFormat = options.useStencil
        ? gl.DEPTH24_STENCIL8
        : gl.DEPTH_COMPONENT16;

      gl.renderbufferStorage(gl.RENDERBUFFER, depthFormat, width, height);

      const attachment = options.useStencil
        ? gl.DEPTH_STENCIL_ATTACHMENT
        : gl.DEPTH_ATTACHMENT;

      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        attachment,
        gl.RENDERBUFFER,
        this.depthRenderbuffer
      );
    }

    // 完全性チェック
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error(`Framebuffer incomplete: ${status}`);
    }

    // バインド解除
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  bind(): void {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.framebuffer);
    this.gl.viewport(0, 0, this.width, this.height);
  }

  unbind(): void {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
  }

  getTexture(): WebGLTexture {
    return this.colorTexture;
  }

  dispose(): void {
    const gl = this.gl;
    gl.deleteTexture(this.colorTexture);
    gl.deleteRenderbuffer(this.depthRenderbuffer);
    gl.deleteFramebuffer(this.framebuffer);
  }
}
```

**使用例**:
```typescript
// レンダーターゲット作成
const renderTarget = new RenderTarget(gl, 1024, 1024);

// オフスクリーンレンダリング
renderTarget.bind();
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
// シーンを描画
renderTarget.unbind();

// レンダーターゲットのテクスチャを使用
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, renderTarget.getTexture());
```

---

## 高度なレンダリング技法

### Deferred Rendering (遅延レンダリング)

```typescript
class DeferredRenderer {
  private gl: ExpoWebGLRenderingContext;
  private gBuffer: {
    framebuffer: WebGLFramebuffer;
    position: WebGLTexture;
    normal: WebGLTexture;
    albedo: WebGLTexture;
    depth: WebGLRenderbuffer;
  };

  constructor(gl: ExpoWebGLRenderingContext, width: number, height: number) {
    this.gl = gl;
    this.gBuffer = this.createGBuffer(width, height);
  }

  private createGBuffer(width: number, height: number) {
    const gl = this.gl;
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);

    // Position buffer (RGB32F)
    const position = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, position);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB32F,
      width,
      height,
      0,
      gl.RGB,
      gl.FLOAT,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      position,
      0
    );

    // Normal buffer (RGB16F)
    const normal = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, normal);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB16F,
      width,
      height,
      0,
      gl.RGB,
      gl.FLOAT,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT1,
      gl.TEXTURE_2D,
      normal,
      0
    );

    // Albedo buffer (RGBA8)
    const albedo = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, albedo);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT2,
      gl.TEXTURE_2D,
      albedo,
      0
    );

    // Depth buffer
    const depth = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(
      gl.RENDERBUFFER,
      gl.DEPTH_COMPONENT24,
      width,
      height
    );
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      depth
    );

    // MRT設定
    gl.drawBuffers([
      gl.COLOR_ATTACHMENT0,
      gl.COLOR_ATTACHMENT1,
      gl.COLOR_ATTACHMENT2,
    ]);

    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('G-Buffer incomplete');
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    return { framebuffer, position, normal, albedo, depth };
  }

  // ジオメトリパス
  geometryPass(scene: Scene): void {
    const gl = this.gl;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.gBuffer.framebuffer);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // シーンをレンダリング
    // フラグメントシェーダーで位置、法線、アルベドを出力
    scene.render();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  // ライティングパス
  lightingPass(lights: Light[]): void {
    const gl = this.gl;

    // G-Bufferをテクスチャとしてバインド
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.gBuffer.position);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.gBuffer.normal);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.gBuffer.albedo);

    // フルスクリーンクワッドでライティング計算
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // 加算ブレンド

    for (const light of lights) {
      this.renderLight(light);
    }

    gl.disable(gl.BLEND);
  }

  private renderLight(light: Light): void {
    // ライトごとにフルスクリーンクワッド描画
    // シェーダーでG-Bufferを読み取りライティング計算
  }
}
```

---

## パフォーマンス最適化

### バッチレンダリング

```typescript
class BatchRenderer {
  private gl: ExpoWebGLRenderingContext;
  private maxBatchSize = 1000;
  private currentBatch: {
    vertices: Float32Array;
    indices: Uint16Array;
    count: number;
  };

  constructor(gl: ExpoWebGLRenderingContext) {
    this.gl = gl;
    this.currentBatch = {
      vertices: new Float32Array(this.maxBatchSize * 8),
      indices: new Uint16Array(this.maxBatchSize * 6),
      count: 0,
    };
  }

  addQuad(
    x: number,
    y: number,
    width: number,
    height: number,
    u0: number,
    v0: number,
    u1: number,
    v1: number
  ): void {
    if (this.currentBatch.count >= this.maxBatchSize) {
      this.flush();
    }

    const i = this.currentBatch.count;
    const vOffset = i * 32; // 4頂点 * 8要素
    const iOffset = i * 6; // 2三角形 * 3頂点

    const v = this.currentBatch.vertices;

    // 頂点1
    v[vOffset + 0] = x;
    v[vOffset + 1] = y;
    v[vOffset + 2] = u0;
    v[vOffset + 3] = v0;

    // 頂点2
    v[vOffset + 8] = x + width;
    v[vOffset + 9] = y;
    v[vOffset + 10] = u1;
    v[vOffset + 11] = v0;

    // 頂点3
    v[vOffset + 16] = x + width;
    v[vOffset + 17] = y + height;
    v[vOffset + 18] = u1;
    v[vOffset + 19] = v1;

    // 頂点4
    v[vOffset + 24] = x;
    v[vOffset + 25] = y + height;
    v[vOffset + 26] = u0;
    v[vOffset + 27] = v1;

    // インデックス
    const idx = this.currentBatch.indices;
    const vIdx = i * 4;
    idx[iOffset + 0] = vIdx + 0;
    idx[iOffset + 1] = vIdx + 1;
    idx[iOffset + 2] = vIdx + 2;
    idx[iOffset + 3] = vIdx + 0;
    idx[iOffset + 4] = vIdx + 2;
    idx[iOffset + 5] = vIdx + 3;

    this.currentBatch.count++;
  }

  flush(): void {
    if (this.currentBatch.count === 0) return;

    const gl = this.gl;

    // バッファ更新
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      0,
      this.currentBatch.vertices.subarray(0, this.currentBatch.count * 32)
    );

    gl.bufferSubData(
      gl.ELEMENT_ARRAY_BUFFER,
      0,
      this.currentBatch.indices.subarray(0, this.currentBatch.count * 6)
    );

    // 描画
    gl.drawElements(
      gl.TRIANGLES,
      this.currentBatch.count * 6,
      gl.UNSIGNED_SHORT,
      0
    );

    this.currentBatch.count = 0;
  }
}
```

---

## まとめ

この章では、Expo GLの各機能について詳細な実装例とベストプラクティスを学びました。

### 次のステップ

- [ハンズオン教材](./06_hands_on_tutorials.md)で実践的なプロジェクトに取り組む
- サンプルコードを実行して理解を深める

---

**参考資料**:
- [WebGL Best Practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)
- [OpenGL ES Programming Guide](https://www.khronos.org/opengles/)
