# 機能一覧

## 目次
1. [全機能カタログ](#全機能カタログ)
2. [機能マトリックス](#機能マトリックス)
3. [使用頻度別分類](#使用頻度別分類)
4. [学習難易度別分類](#学習難易度別分類)

---

## 全機能カタログ

### 1. コア機能

#### GLView Component
| 機能 | 説明 | 使用例 |
|------|------|--------|
| Context Creation | GLコンテキストの作成と管理 | `onContextCreate` |
| MSAA | マルチサンプルアンチエイリアシング | `msaaSamples={4}` |
| Error Handling | エラーハンドリング | `onContextCreateError` |
| Snapshot | スクリーンショット取得 | `GLView.takeSnapshotAsync()` |

```typescript
// 基本的な使用例
import { GLView } from 'expo-gl';

<GLView
  style={{ flex: 1 }}
  onContextCreate={onContextCreate}
  msaaSamples={4}
  onContextCreateError={(error) => console.error(error)}
/>
```

---

### 2. レンダリング機能

#### 2.1 基本描画

| 機能 | API | 難易度 | 頻度 |
|------|-----|--------|------|
| クリア | `clear()`, `clearColor()` | ⭐ | ★★★ |
| ビューポート | `viewport()`, `scissor()` | ⭐ | ★★★ |
| 点描画 | `drawArrays(POINTS)` | ⭐ | ★☆☆ |
| 線描画 | `drawArrays(LINES)` | ⭐ | ★★☆ |
| 三角形描画 | `drawArrays(TRIANGLES)` | ⭐ | ★★★ |
| インデックス描画 | `drawElements()` | ⭐⭐ | ★★★ |
| インスタンス描画 | `drawArraysInstanced()` | ⭐⭐⭐ | ★★☆ |

```typescript
// 描画の基本
gl.clearColor(0.0, 0.0, 0.0, 1.0);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.viewport(0, 0, width, height);

// 三角形描画
gl.drawArrays(gl.TRIANGLES, 0, 3);

// インデックス付き描画
gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);

// インスタンス描画
gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, 100);
```

#### 2.2 レンダリングステート

| 機能 | API | 説明 |
|------|-----|------|
| 深度テスト | `enable(DEPTH_TEST)` | Z-buffer管理 |
| ステンシルテスト | `enable(STENCIL_TEST)` | マスク処理 |
| ブレンディング | `enable(BLEND)` | 透過処理 |
| カリング | `enable(CULL_FACE)` | 背面除去 |
| シザーテスト | `enable(SCISSOR_TEST)` | クリッピング |

```typescript
// 深度テスト
gl.enable(gl.DEPTH_TEST);
gl.depthFunc(gl.LESS);
gl.depthMask(true);

// ブレンディング
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
gl.blendEquation(gl.FUNC_ADD);

// カリング
gl.enable(gl.CULL_FACE);
gl.cullFace(gl.BACK);
gl.frontFace(gl.CCW);
```

---

### 3. シェーダー機能

#### 3.1 シェーダー管理

| 機能 | API | WebGL 1.0 | WebGL 2.0 |
|------|-----|-----------|-----------|
| シェーダー作成 | `createShader()` | ✅ | ✅ |
| コンパイル | `compileShader()` | ✅ | ✅ |
| プログラム作成 | `createProgram()` | ✅ | ✅ |
| リンク | `linkProgram()` | ✅ | ✅ |
| 使用 | `useProgram()` | ✅ | ✅ |
| 削除 | `deleteShader()`, `deleteProgram()` | ✅ | ✅ |

```typescript
// シェーダープログラム作成
const vertexShader = gl.createShader(gl.VERTEX_SHADER);
gl.shaderSource(vertexShader, vertexShaderSource);
gl.compileShader(vertexShader);

const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
gl.shaderSource(fragmentShader, fragmentShaderSource);
gl.compileShader(fragmentShader);

const program = gl.createProgram();
gl.attachShader(program, vertexShader);
gl.attachShader(program, fragmentShader);
gl.linkProgram(program);
gl.useProgram(program);
```

#### 3.2 Uniform変数

| 型 | API | 用途 |
|---|-----|------|
| float | `uniform1f()` | スカラー値 |
| vec2/3/4 | `uniform2f()`, `uniform3f()`, `uniform4f()` | ベクトル |
| mat2/3/4 | `uniformMatrix2fv()`, `uniformMatrix3fv()`, `uniformMatrix4fv()` | 行列 |
| sampler2D | `uniform1i()` | テクスチャ |
| int配列 | `uniform1iv()` | 整数配列 |
| float配列 | `uniform1fv()` | 浮動小数配列 |

```typescript
// Uniform変数の設定
const uColor = gl.getUniformLocation(program, 'uColor');
gl.uniform4f(uColor, 1.0, 0.0, 0.0, 1.0);

const uMatrix = gl.getUniformLocation(program, 'uModelViewMatrix');
gl.uniformMatrix4fv(uMatrix, false, matrix);

const uTexture = gl.getUniformLocation(program, 'uTexture');
gl.uniform1i(uTexture, 0); // テクスチャユニット0
```

#### 3.3 Attribute変数

| 機能 | API | 説明 |
|------|-----|------|
| 属性取得 | `getAttribLocation()` | 属性インデックス取得 |
| 属性有効化 | `enableVertexAttribArray()` | 属性を有効化 |
| 属性設定 | `vertexAttribPointer()` | データフォーマット指定 |
| 除数設定 | `vertexAttribDivisor()` | インスタンス描画用 |

```typescript
// 頂点属性の設定
const aPosition = gl.getAttribLocation(program, 'aPosition');
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(aPosition);

// インスタンス属性
const aInstanceColor = gl.getAttribLocation(program, 'aInstanceColor');
gl.bindBuffer(gl.ARRAY_BUFFER, instanceColorBuffer);
gl.vertexAttribPointer(aInstanceColor, 4, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(aInstanceColor);
gl.vertexAttribDivisor(aInstanceColor, 1); // インスタンスごとに変化
```

---

### 4. バッファ機能

#### 4.1 バッファタイプ

| バッファタイプ | 用途 | WebGL 1.0 | WebGL 2.0 |
|--------------|------|-----------|-----------|
| ARRAY_BUFFER | 頂点データ | ✅ | ✅ |
| ELEMENT_ARRAY_BUFFER | インデックス | ✅ | ✅ |
| UNIFORM_BUFFER | Uniformデータ | ❌ | ✅ |
| TRANSFORM_FEEDBACK_BUFFER | TF出力 | ❌ | ✅ |
| COPY_READ_BUFFER | コピー元 | ❌ | ✅ |
| COPY_WRITE_BUFFER | コピー先 | ❌ | ✅ |
| PIXEL_PACK_BUFFER | ピクセル読み取り | ❌ | ✅ |
| PIXEL_UNPACK_BUFFER | ピクセル転送 | ❌ | ✅ |

```typescript
// 頂点バッファ
const vbo = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

// インデックスバッファ
const ibo = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

// Uniformバッファ (WebGL 2.0)
const ubo = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferData(gl.UNIFORM_BUFFER, uniformData, gl.DYNAMIC_DRAW);
```

#### 4.2 バッファ操作

| 機能 | API | 説明 |
|------|-----|------|
| 作成 | `createBuffer()` | バッファオブジェクト作成 |
| バインド | `bindBuffer()` | バッファバインド |
| データ設定 | `bufferData()` | データ全体設定 |
| 部分更新 | `bufferSubData()` | 部分データ更新 |
| コピー | `copyBufferSubData()` | バッファ間コピー (WGL2) |
| 削除 | `deleteBuffer()` | バッファ削除 |

---

### 5. テクスチャ機能

#### 5.1 テクスチャタイプ

| タイプ | 説明 | WebGL 1.0 | WebGL 2.0 |
|-------|------|-----------|-----------|
| TEXTURE_2D | 2Dテクスチャ | ✅ | ✅ |
| TEXTURE_CUBE_MAP | キューブマップ | ✅ | ✅ |
| TEXTURE_3D | 3Dテクスチャ | ❌ | ✅ |
| TEXTURE_2D_ARRAY | 2D配列テクスチャ | ❌ | ✅ |

```typescript
// 2Dテクスチャ
const texture2D = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture2D);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

// キューブマップ
const textureCube = gl.createTexture();
gl.bindTexture(gl.TEXTURE_CUBE_MAP, textureCube);
for (let i = 0; i < 6; i++) {
  gl.texImage2D(
    gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
    0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE,
    cubeImages[i]
  );
}

// 3Dテクスチャ (WebGL 2.0)
const texture3D = gl.createTexture();
gl.bindTexture(gl.TEXTURE_3D, texture3D);
gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA, width, height, depth, 0,
              gl.RGBA, gl.UNSIGNED_BYTE, data);
```

#### 5.2 テクスチャパラメータ

| パラメータ | 値 | 説明 |
|-----------|---|------|
| MIN_FILTER | NEAREST, LINEAR, MIPMAP系 | 縮小フィルター |
| MAG_FILTER | NEAREST, LINEAR | 拡大フィルター |
| WRAP_S | REPEAT, CLAMP_TO_EDGE, MIRRORED_REPEAT | S軸ラップ |
| WRAP_T | REPEAT, CLAMP_TO_EDGE, MIRRORED_REPEAT | T軸ラップ |
| WRAP_R | REPEAT, CLAMP_TO_EDGE, MIRRORED_REPEAT | R軸ラップ (3D) |

```typescript
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
gl.generateMipmap(gl.TEXTURE_2D);
```

#### 5.3 圧縮テクスチャ

| フォーマット | プラットフォーム | 用途 |
|------------|----------------|------|
| S3TC (DXT) | PC, 一部Android | 高品質 |
| PVRTC | iOS, 一部Android | モバイル最適化 |
| ETC1/ETC2 | Android | Android標準 |
| ASTC | 最新デバイス | 次世代 |

```typescript
// 圧縮テクスチャの使用
const ext = gl.getExtension('WEBGL_compressed_texture_s3tc');
if (ext) {
  gl.compressedTexImage2D(
    gl.TEXTURE_2D, 0,
    ext.COMPRESSED_RGBA_S3TC_DXT5_EXT,
    width, height, 0,
    compressedData
  );
}
```

---

### 6. フレームバッファ機能

#### 6.1 Framebuffer操作

| 機能 | API | 用途 |
|------|-----|------|
| 作成 | `createFramebuffer()` | FBO作成 |
| バインド | `bindFramebuffer()` | FBOバインド |
| テクスチャアタッチ | `framebufferTexture2D()` | カラー/深度アタッチ |
| レンダーバッファアタッチ | `framebufferRenderbuffer()` | RBOアタッチ |
| ステータス確認 | `checkFramebufferStatus()` | 完全性チェック |
| ブリット | `blitFramebuffer()` | コピー (WGL2) |

```typescript
// オフスクリーンレンダリング
const fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

const colorTexture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, colorTexture);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0,
              gl.RGBA, gl.UNSIGNED_BYTE, null);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
                        gl.TEXTURE_2D, colorTexture, 0);

// 深度バッファ
const depthRB = gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER, depthRB);
gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT,
                           gl.RENDERBUFFER, depthRB);

// 完全性チェック
if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
  console.error('Framebuffer not complete!');
}
```

#### 6.2 Multiple Render Targets (MRT)

```typescript
// MRT設定 (WebGL 2.0)
const attachments = [
  gl.COLOR_ATTACHMENT0,  // カラー
  gl.COLOR_ATTACHMENT1,  // 法線
  gl.COLOR_ATTACHMENT2,  // 位置
  gl.COLOR_ATTACHMENT3,  // その他
];
gl.drawBuffers(attachments);

// フラグメントシェーダー
/*
#version 300 es
precision highp float;

layout(location = 0) out vec4 fragColor;
layout(location = 1) out vec4 fragNormal;
layout(location = 2) out vec4 fragPosition;

void main() {
  fragColor = vec4(color, 1.0);
  fragNormal = vec4(normal, 1.0);
  fragPosition = vec4(position, 1.0);
}
*/
```

---

### 7. WebGL 2.0専用機能

#### 7.1 Vertex Array Objects (VAO)

```typescript
// VAOの使用
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

// 頂点属性設定（VAOに記録される）
setupVertexAttributes(gl, program);

// 描画時
gl.bindVertexArray(vao);
gl.drawArrays(gl.TRIANGLES, 0, count);
```

#### 7.2 Transform Feedback

```typescript
// Transform Feedback設定
gl.transformFeedbackVaryings(
  program,
  ['vPosition', 'vVelocity'],
  gl.SEPARATE_ATTRIBS
);
gl.linkProgram(program); // 再リンク必要

const tf = gl.createTransformFeedback();
gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf);
gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, outputBuffer);

// 描画 & フィードバック
gl.beginTransformFeedback(gl.POINTS);
gl.drawArrays(gl.POINTS, 0, particleCount);
gl.endTransformFeedback();
```

#### 7.3 Uniform Buffer Objects (UBO)

```typescript
// UBO使用
const blockIndex = gl.getUniformBlockIndex(program, 'Matrices');
gl.uniformBlockBinding(program, blockIndex, 0);

const ubo = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferData(gl.UNIFORM_BUFFER, matrixData, gl.DYNAMIC_DRAW);
gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
```

#### 7.4 Sampler Objects

```typescript
const sampler = gl.createSampler();
gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.bindSampler(0, sampler);
```

---

## 機能マトリックス

### プラットフォーム対応表

| 機能カテゴリ | iOS | Android High | Android Low | Web |
|------------|-----|--------------|-------------|-----|
| **基本描画** | ✅ | ✅ | ✅ | ✅ |
| **WebGL 1.0** | ✅ | ✅ | ✅ | ✅ |
| **WebGL 2.0** | ✅ | ✅ | ⚠️¹ | ✅² |
| **VAO** | ✅ | ✅ | ⚠️ | ✅ |
| **Transform Feedback** | ✅ | ✅ | ❌ | ✅ |
| **UBO** | ✅ | ✅ | ⚠️ | ✅ |
| **MRT** | ✅ | ✅ | ⚠️ | ✅ |
| **3D Textures** | ✅ | ✅ | ⚠️ | ✅ |
| **MSAA** | ✅ | ✅ | ⚠️ | ⚠️ |
| **圧縮テクスチャ** | PVRTC | ETC/S3TC | ETC | 制限あり |

¹ デバイス依存
² ブラウザ依存

---

## 使用頻度別分類

### 超高頻度 (★★★)

**すべてのプロジェクトで使用**:
- `clear()`, `clearColor()`
- `viewport()`
- `useProgram()`
- `drawArrays()` / `drawElements()`
- `bufferData()`
- `texImage2D()`
- `uniformMatrix4fv()`
- `endFrameEXP()`

### 高頻度 (★★☆)

**多くのプロジェクトで使用**:
- `createShader()`, `compileShader()`
- `createProgram()`, `linkProgram()`
- `enable(DEPTH_TEST)`, `enable(BLEND)`
- `createFramebuffer()`
- `generateMipmap()`
- `vertexAttribPointer()`

### 中頻度 (★☆☆)

**特定の用途で使用**:
- Transform Feedback
- Uniform Buffer Objects
- Multiple Render Targets
- `readPixels()`
- インスタンス描画

### 低頻度 (☆☆☆)

**高度な用途でのみ使用**:
- Query Objects
- Sync Objects
- 圧縮テクスチャ
- Sampler Objects

---

## 学習難易度別分類

### 初級 (⭐)

**1-2日で習得可能**:
- 基本描画 (clear, viewport)
- 単色描画
- 基本的なバッファ操作

### 中級 (⭐⭐)

**1-2週間で習得**:
- シェーダープログラミング
- テクスチャマッピング
- 3D変換 (行列)
- ライティング

### 上級 (⭐⭐⭐)

**1ヶ月以上**:
- 高度なシェーダーエフェクト
- パフォーマンス最適化
- Transform Feedback
- MRT / Deferred Rendering

### エキスパート (⭐⭐⭐⭐)

**数ヶ月の実践**:
- GPUパーティクル
- 物理ベースレンダリング
- リアルタイムGI
- カスタムレンダリングパイプライン

---

## まとめ

### 機能統計

- **総API数**: 200+
- **WebGL 1.0互換**: 100%
- **WebGL 2.0互換**: 95%
- **Expo独自拡張**: 2個

### 学習推奨順序

1. **Week 1**: 基本描画、シェーダー基礎
2. **Week 2**: テクスチャ、バッファ
3. **Week 3**: 3D変換、ライティング
4. **Week 4**: 高度な機能 (VAO, FBO等)

### 次のステップ

- [各機能詳細](./05_feature_details.md)で実装方法を学習
- [ハンズオン教材](./06_hands_on_tutorials.md)で実践

---

**参考資料**:
- [WebGL 2.0 API Quick Reference](https://www.khronos.org/files/webgl20-reference-guide.pdf)
- [Expo GL Examples](https://github.com/expo/expo/tree/main/apps/native-component-list/src/screens/GL)
