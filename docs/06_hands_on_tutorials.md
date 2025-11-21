# ハンズオン教材

## 目次
1. [初級チュートリアル](#初級チュートリアル)
2. [中級プロジェクト](#中級プロジェクト)
3. [上級実装例](#上級実装例)
4. [実務パターン](#実務パターン)

---

## 初級チュートリアル

### Tutorial 1: 単色で塗りつぶす

**所要時間**: 30分
**難易度**: ⭐
**学習内容**: GLViewの基本、クリア操作

#### ステップ1: プロジェクトセットアップ

```typescript
// App.tsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';

export default function App() {
  const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
    // ビューポート設定
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    // 背景色設定 (赤)
    gl.clearColor(1.0, 0.0, 0.0, 1.0);

    // クリア実行
    gl.clear(gl.COLOR_BUFFER_BIT);

    // フレーム終了
    gl.endFrameEXP();
  };

  return (
    <View style={styles.container}>
      <GLView
        style={styles.glView}
        onContextCreate={handleContextCreate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  glView: {
    flex: 1,
  },
});
```

#### ステップ2: 色を変化させる

```typescript
const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

  let hue = 0;

  const render = () => {
    // HSVからRGBへ変換
    const rgb = hsvToRgb(hue, 1, 1);

    gl.clearColor(rgb[0], rgb[1], rgb[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.endFrameEXP();

    hue = (hue + 1) % 360;

    requestAnimationFrame(render);
  };

  render();
};

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0, g = 0, b = 0;

  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  return [r + m, g + m, b + m];
}
```

**チャレンジ**: タップで色を変更する機能を追加してみましょう。

---

### Tutorial 2: 三角形を描画する

**所要時間**: 1-2時間
**難易度**: ⭐⭐
**学習内容**: シェーダー、バッファ、描画コマンド

#### ステップ1: シェーダー作成

```typescript
// shaders.ts
export const vertexShaderSource = `#version 300 es
in vec2 aPosition;
in vec3 aColor;

out vec3 vColor;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
  vColor = aColor;
}
`;

export const fragmentShaderSource = `#version 300 es
precision highp float;

in vec3 vColor;
out vec4 fragColor;

void main() {
  fragColor = vec4(vColor, 1.0);
}
`;
```

#### ステップ2: シェーダーコンパイル

```typescript
// utils/shader.ts
import { ExpoWebGLRenderingContext } from 'expo-gl';

export function createShader(
  gl: ExpoWebGLRenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Failed to create shader');
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
  if (!success) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed: ${log}`);
  }

  return shader;
}

export function createProgram(
  gl: ExpoWebGLRenderingContext,
  vertexShader: WebGLShader,
  fragmentShader: WebGLShader
): WebGLProgram {
  const program = gl.createProgram();
  if (!program) {
    throw new Error('Failed to create program');
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  const success = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (!success) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program linking failed: ${log}`);
  }

  return program;
}
```

#### ステップ3: 三角形描画

```typescript
// TriangleExample.tsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import { vertexShaderSource, fragmentShaderSource } from './shaders';
import { createShader, createProgram } from './utils/shader';

export default function TriangleExample() {
  const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    // シェーダーコンパイル
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(
      gl,
      gl.FRAGMENT_SHADER,
      fragmentShaderSource
    );
    const program = createProgram(gl, vertexShader, fragmentShader);

    // 頂点データ (位置 + 色)
    const vertices = new Float32Array([
      // x,    y,     r,    g,    b
       0.0,  0.5,   1.0,  0.0,  0.0,  // 頂点1 (上, 赤)
      -0.5, -0.5,   0.0,  1.0,  0.0,  // 頂点2 (左下, 緑)
       0.5, -0.5,   0.0,  0.0,  1.0,  // 頂点3 (右下, 青)
    ]);

    // バッファ作成
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    // 属性設定
    const aPosition = gl.getAttribLocation(program, 'aPosition');
    const aColor = gl.getAttribLocation(program, 'aColor');

    const stride = 5 * Float32Array.BYTES_PER_ELEMENT;

    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aPosition);

    gl.vertexAttribPointer(
      aColor,
      3,
      gl.FLOAT,
      false,
      stride,
      2 * Float32Array.BYTES_PER_ELEMENT
    );
    gl.enableVertexAttribArray(aColor);

    // 描画
    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.endFrameEXP();
  };

  return (
    <View style={styles.container}>
      <GLView style={styles.glView} onContextCreate={handleContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glView: { flex: 1 },
});
```

**チャレンジ**:
1. 四角形を描画してみましょう（2つの三角形を使用）
2. 三角形を回転させるアニメーションを追加してみましょう

---

### Tutorial 3: テクスチャマッピング

**所要時間**: 2-3時間
**難易度**: ⭐⭐
**学習内容**: テクスチャ読み込み、UV座標

#### ステップ1: テクスチャ用シェーダー

```typescript
// textureShaders.ts
export const vertexShaderSource = `#version 300 es
in vec2 aPosition;
in vec2 aTexCoord;

out vec2 vTexCoord;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
  vTexCoord = aTexCoord;
}
`;

export const fragmentShaderSource = `#version 300 es
precision highp float;

in vec2 vTexCoord;
out vec4 fragColor;

uniform sampler2D uTexture;

void main() {
  fragColor = texture(uTexture, vTexCoord);
}
`;
```

#### ステップ2: テクスチャローダー

```typescript
// utils/texture.ts
import { Asset } from 'expo-asset';
import { ExpoWebGLRenderingContext } from 'expo-gl';

export async function loadTexture(
  gl: ExpoWebGLRenderingContext,
  assetModule: number
): Promise<WebGLTexture> {
  const texture = gl.createTexture();
  if (!texture) {
    throw new Error('Failed to create texture');
  }

  gl.bindTexture(gl.TEXTURE_2D, texture);

  // 仮の1x1ピクセル
  const pixel = new Uint8Array([255, 0, 255, 255]);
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

  // アセット読み込み
  const asset = Asset.fromModule(assetModule);
  await asset.downloadAsync();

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
      gl.generateMipmap(gl.TEXTURE_2D);

      // テクスチャパラメータ
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      resolve();
    };

    image.onerror = () => reject(new Error('Failed to load image'));
  });

  return texture;
}
```

#### ステップ3: テクスチャ付き四角形

```typescript
// TexturedQuadExample.tsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import { loadTexture } from './utils/texture';
import { createShader, createProgram } from './utils/shader';
import { vertexShaderSource, fragmentShaderSource } from './textureShaders';

export default function TexturedQuadExample() {
  const handleContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    // シェーダー
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(
      gl,
      gl.FRAGMENT_SHADER,
      fragmentShaderSource
    );
    const program = createProgram(gl, vertexShader, fragmentShader);

    // 頂点データ (位置 + UV)
    const vertices = new Float32Array([
      // x,    y,    u,   v
      -0.5,  0.5,  0.0, 0.0,  // 左上
       0.5,  0.5,  1.0, 0.0,  // 右上
      -0.5, -0.5,  0.0, 1.0,  // 左下
       0.5, -0.5,  1.0, 1.0,  // 右下
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    // 属性設定
    const aPosition = gl.getAttribLocation(program, 'aPosition');
    const aTexCoord = gl.getAttribLocation(program, 'aTexCoord');
    const stride = 4 * Float32Array.BYTES_PER_ELEMENT;

    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aPosition);

    gl.vertexAttribPointer(
      aTexCoord,
      2,
      gl.FLOAT,
      false,
      stride,
      2 * Float32Array.BYTES_PER_ELEMENT
    );
    gl.enableVertexAttribArray(aTexCoord);

    // テクスチャ読み込み
    const texture = await loadTexture(gl, require('./assets/image.png'));

    // 描画
    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);

    const uTexture = gl.getUniformLocation(program, 'uTexture');
    gl.uniform1i(uTexture, 0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.endFrameEXP();
  };

  return (
    <View style={styles.container}>
      <GLView style={styles.glView} onContextCreate={handleContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glView: { flex: 1 },
});
```

---

## 中級プロジェクト

### Project 1: 回転する3Dキューブ

**所要時間**: 4-6時間
**難易度**: ⭐⭐⭐
**学習内容**: 3D変換、行列演算、深度テスト

#### ステップ1: 行列ライブラリ (簡易版)

```typescript
// utils/matrix.ts
export class Matrix4 {
  elements: Float32Array;

  constructor() {
    this.elements = new Float32Array(16);
    this.identity();
  }

  identity(): this {
    const e = this.elements;
    e[0] = 1; e[4] = 0; e[8] = 0;  e[12] = 0;
    e[1] = 0; e[5] = 1; e[9] = 0;  e[13] = 0;
    e[2] = 0; e[6] = 0; e[10] = 1; e[14] = 0;
    e[3] = 0; e[7] = 0; e[11] = 0; e[15] = 1;
    return this;
  }

  perspective(fov: number, aspect: number, near: number, far: number): this {
    const f = 1.0 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    const e = this.elements;

    e[0] = f / aspect;
    e[1] = 0;
    e[2] = 0;
    e[3] = 0;

    e[4] = 0;
    e[5] = f;
    e[6] = 0;
    e[7] = 0;

    e[8] = 0;
    e[9] = 0;
    e[10] = (far + near) * nf;
    e[11] = -1;

    e[12] = 0;
    e[13] = 0;
    e[14] = 2 * far * near * nf;
    e[15] = 0;

    return this;
  }

  translate(x: number, y: number, z: number): this {
    const e = this.elements;
    e[12] += e[0] * x + e[4] * y + e[8] * z;
    e[13] += e[1] * x + e[5] * y + e[9] * z;
    e[14] += e[2] * x + e[6] * y + e[10] * z;
    e[15] += e[3] * x + e[7] * y + e[11] * z;
    return this;
  }

  rotateX(angle: number): this {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const e = this.elements;

    const e4 = e[4], e5 = e[5], e6 = e[6], e7 = e[7];
    const e8 = e[8], e9 = e[9], e10 = e[10], e11 = e[11];

    e[4] = e4 * c + e8 * s;
    e[5] = e5 * c + e9 * s;
    e[6] = e6 * c + e10 * s;
    e[7] = e7 * c + e11 * s;

    e[8] = e8 * c - e4 * s;
    e[9] = e9 * c - e5 * s;
    e[10] = e10 * c - e6 * s;
    e[11] = e11 * c - e7 * s;

    return this;
  }

  rotateY(angle: number): this {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const e = this.elements;

    const e0 = e[0], e1 = e[1], e2 = e[2], e3 = e[3];
    const e8 = e[8], e9 = e[9], e10 = e[10], e11 = e[11];

    e[0] = e0 * c - e8 * s;
    e[1] = e1 * c - e9 * s;
    e[2] = e2 * c - e10 * s;
    e[3] = e3 * c - e11 * s;

    e[8] = e0 * s + e8 * c;
    e[9] = e1 * s + e9 * c;
    e[10] = e2 * s + e10 * c;
    e[11] = e3 * s + e11 * c;

    return this;
  }
}
```

#### ステップ2: 3Dキューブシェーダー

```typescript
// cubeShaders.ts
export const vertexShaderSource = `#version 300 es
in vec3 aPosition;
in vec3 aColor;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

out vec3 vColor;

void main() {
  gl_Position = uProjectionMatrix * uModelViewMatrix * vec4(aPosition, 1.0);
  vColor = aColor;
}
`;

export const fragmentShaderSource = `#version 300 es
precision highp float;

in vec3 vColor;
out vec4 fragColor;

void main() {
  fragColor = vec4(vColor, 1.0);
}
`;
```

#### ステップ3: キューブレンダラー

```typescript
// CubeExample.tsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import { Matrix4 } from './utils/matrix';
import { createShader, createProgram } from './utils/shader';
import { vertexShaderSource, fragmentShaderSource } from './cubeShaders';

export default function CubeExample() {
  const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    // 深度テスト有効化
    gl.enable(gl.DEPTH_TEST);

    // シェーダー
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = createShader(
      gl,
      gl.FRAGMENT_SHADER,
      fragmentShaderSource
    );
    const program = createProgram(gl, vertexShader, fragmentShader);

    // キューブ頂点データ
    const vertices = new Float32Array([
      // 前面 (赤)
      -1, -1,  1,  1, 0, 0,
       1, -1,  1,  1, 0, 0,
       1,  1,  1,  1, 0, 0,
      -1,  1,  1,  1, 0, 0,
      // 背面 (緑)
      -1, -1, -1,  0, 1, 0,
      -1,  1, -1,  0, 1, 0,
       1,  1, -1,  0, 1, 0,
       1, -1, -1,  0, 1, 0,
      // 上面 (青)
      -1,  1, -1,  0, 0, 1,
      -1,  1,  1,  0, 0, 1,
       1,  1,  1,  0, 0, 1,
       1,  1, -1,  0, 0, 1,
      // 下面 (黄)
      -1, -1, -1,  1, 1, 0,
       1, -1, -1,  1, 1, 0,
       1, -1,  1,  1, 1, 0,
      -1, -1,  1,  1, 1, 0,
      // 右面 (シアン)
       1, -1, -1,  0, 1, 1,
       1,  1, -1,  0, 1, 1,
       1,  1,  1,  0, 1, 1,
       1, -1,  1,  0, 1, 1,
      // 左面 (マゼンタ)
      -1, -1, -1,  1, 0, 1,
      -1, -1,  1,  1, 0, 1,
      -1,  1,  1,  1, 0, 1,
      -1,  1, -1,  1, 0, 1,
    ]);

    const indices = new Uint16Array([
       0,  1,  2,   0,  2,  3,  // 前
       4,  5,  6,   4,  6,  7,  // 背
       8,  9, 10,   8, 10, 11,  // 上
      12, 13, 14,  12, 14, 15,  // 下
      16, 17, 18,  16, 18, 19,  // 右
      20, 21, 22,  20, 22, 23,  // 左
    ]);

    // バッファ作成
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    // 属性設定
    const aPosition = gl.getAttribLocation(program, 'aPosition');
    const aColor = gl.getAttribLocation(program, 'aColor');
    const stride = 6 * Float32Array.BYTES_PER_ELEMENT;

    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aPosition);

    gl.vertexAttribPointer(
      aColor,
      3,
      gl.FLOAT,
      false,
      stride,
      3 * Float32Array.BYTES_PER_ELEMENT
    );
    gl.enableVertexAttribArray(aColor);

    // Uniform取得
    const uModelViewMatrix = gl.getUniformLocation(program, 'uModelViewMatrix');
    const uProjectionMatrix = gl.getUniformLocation(
      program,
      'uProjectionMatrix'
    );

    // 投影行列
    const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    const projectionMatrix = new Matrix4().perspective(
      Math.PI / 4,
      aspect,
      0.1,
      100.0
    );

    // アニメーションループ
    let rotation = 0;

    const render = () => {
      // モデルビュー行列
      const modelViewMatrix = new Matrix4()
        .translate(0, 0, -7)
        .rotateX(rotation * 0.7)
        .rotateY(rotation);

      // クリア
      gl.clearColor(0.1, 0.1, 0.1, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 描画
      gl.useProgram(program);
      gl.uniformMatrix4fv(uModelViewMatrix, false, modelViewMatrix.elements);
      gl.uniformMatrix4fv(uProjectionMatrix, false, projectionMatrix.elements);

      gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);

      gl.endFrameEXP();

      rotation += 0.01;
      requestAnimationFrame(render);
    };

    render();
  };

  return (
    <View style={styles.container}>
      <GLView style={styles.glView} onContextCreate={handleContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glView: { flex: 1 },
});
```

**チャレンジ**:
1. ライティングを追加してみましょう
2. タッチで回転速度を制御してみましょう

---

## 上級実装例

### Project 2: パーティクルシステム

**所要時間**: 8-12時間
**難易度**: ⭐⭐⭐⭐
**学習内容**: Transform Feedback、インスタンス描画、GPUパーティクル

```typescript
// ParticleSystem.tsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';

// Transform Feedbackシェーダー
const updateVertexShader = `#version 300 es
in vec3 aPosition;
in vec3 aVelocity;
in float aLife;

uniform float uDeltaTime;
uniform vec3 uGravity;

out vec3 vPosition;
out vec3 vVelocity;
out float vLife;

void main() {
  vPosition = aPosition + aVelocity * uDeltaTime;
  vVelocity = aVelocity + uGravity * uDeltaTime;
  vLife = aLife - uDeltaTime;

  // リセット条件
  if (vLife <= 0.0) {
    vPosition = vec3(0.0, 0.0, 0.0);
    vVelocity = vec3(
      (fract(sin(gl_VertexID * 12.9898)) - 0.5) * 2.0,
      abs(fract(sin(gl_VertexID * 78.233)) * 5.0),
      (fract(sin(gl_VertexID * 45.164)) - 0.5) * 2.0
    );
    vLife = 3.0;
  }
}
`;

const updateFragmentShader = `#version 300 es
precision highp float;
void main() {}
`;

// レンダリングシェーダー
const renderVertexShader = `#version 300 es
in vec3 aPosition;
in float aLife;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

out float vLife;

void main() {
  gl_Position = uProjectionMatrix * uModelViewMatrix * vec4(aPosition, 1.0);
  gl_PointSize = max(1.0, 10.0 * aLife);
  vLife = aLife;
}
`;

const renderFragmentShader = `#version 300 es
precision highp float;

in float vLife;
out vec4 fragColor;

void main() {
  vec2 coord = gl_PointCoord - vec0.5;
  float dist = length(coord);
  if (dist > 0.5) discard;

  float alpha = (1.0 - dist * 2.0) * vLife / 3.0;
  vec3 color = mix(vec3(1.0, 0.5, 0.0), vec3(1.0, 0.0, 0.0), vLife / 3.0);

  fragColor = vec4(color, alpha);
}
`;

export default function ParticleSystem() {
  const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
    // 実装は読者への演習として残します
    // ヒント: Transform Feedbackを使用してGPU上でパーティクル更新
  };

  return (
    <View style={styles.container}>
      <GLView style={styles.glView} onContextCreate={handleContextCreate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glView: { flex: 1 },
});
```

---

## 実務パターン

### Pattern 1: リソース管理クラス

```typescript
// ResourceManager.ts
export class ResourceManager {
  private gl: ExpoWebGLRenderingContext;
  private textures: Map<string, WebGLTexture> = new Map();
  private programs: Map<string, WebGLProgram> = new Map();
  private buffers: Map<string, WebGLBuffer> = new Map();

  constructor(gl: ExpoWebGLRenderingContext) {
    this.gl = gl;
  }

  async loadTexture(id: string, source: number): Promise<WebGLTexture> {
    if (this.textures.has(id)) {
      return this.textures.get(id)!;
    }

    const texture = await loadTexture(this.gl, source);
    this.textures.set(id, texture);
    return texture;
  }

  createProgram(
    id: string,
    vertexSource: string,
    fragmentSource: string
  ): WebGLProgram {
    if (this.programs.has(id)) {
      return this.programs.get(id)!;
    }

    const vs = createShader(this.gl, this.gl.VERTEX_SHADER, vertexSource);
    const fs = createShader(this.gl, this.gl.FRAGMENT_SHADER, fragmentSource);
    const program = createProgram(this.gl, vs, fs);

    this.programs.set(id, program);
    return program;
  }

  dispose(): void {
    this.textures.forEach((tex) => this.gl.deleteTexture(tex));
    this.programs.forEach((prog) => this.gl.deleteProgram(prog));
    this.buffers.forEach((buf) => this.gl.deleteBuffer(buf));

    this.textures.clear();
    this.programs.clear();
    this.buffers.clear();
  }
}
```

### Pattern 2: レンダリングパイプライン

```typescript
// RenderPipeline.ts
export class RenderPipeline {
  private passes: RenderPass[] = [];

  addPass(pass: RenderPass): void {
    this.passes.push(pass);
  }

  execute(gl: ExpoWebGLRenderingContext): void {
    for (const pass of this.passes) {
      pass.execute(gl);
    }
  }
}

interface RenderPass {
  execute(gl: ExpoWebGLRenderingContext): void;
}

// 使用例
const pipeline = new RenderPipeline();
pipeline.addPass(new GeometryPass());
pipeline.addPass(new LightingPass());
pipeline.addPass(new PostProcessPass());

pipeline.execute(gl);
```

---

## まとめ

このハンズオン教材では、初級から上級まで段階的にExpo GLを学習できます。

### 推奨学習順序

1. **Week 1**: Tutorial 1-3 (基礎)
2. **Week 2-3**: Project 1 (3D基礎)
3. **Week 4-6**: Project 2 + 実務パターン (応用)

### 次のステップ

実際のアプリケーションを開発して、学んだ知識を実践しましょう！

---

**参考リソース**:
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [Learn OpenGL](https://learnopengl.com/)
- [Three.js Journey](https://threejs-journey.com/)
