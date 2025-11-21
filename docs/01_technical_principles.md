# 技術的原理とアーキテクチャ

## 目次
1. [OpenGL ESの基礎](#opengl-esの基礎)
2. [Expo GLの内部実装](#expo-glの内部実装)
3. [WebGLとの関係性](#webglとの関係性)
4. [レンダリングパイプライン](#レンダリングパイプライン)
5. [メモリ管理とパフォーマンス](#メモリ管理とパフォーマンス)

---

## OpenGL ESの基礎

### OpenGL ESとは

OpenGL ES (OpenGL for Embedded Systems)は、組み込みシステムやモバイルデバイス向けに最適化された3Dグラフィックスライブラリです。

#### 主要な特徴
- **軽量**: デスクトップ版OpenGLから不要な機能を削減
- **効率的**: モバイルGPUに最適化
- **標準化**: クロスプラットフォーム対応
- **階層構造**: ES 1.x（固定機能）、ES 2.0/3.0（プログラマブルシェーダー）

### OpenGL ESのバージョン

| バージョン | リリース年 | 主な特徴 |
|-----------|-----------|---------|
| ES 1.0/1.1 | 2003/2004 | 固定機能パイプライン |
| ES 2.0 | 2007 | プログラマブルシェーダー導入 |
| ES 3.0 | 2012 | 高度なテクスチャ、Transform Feedback |
| ES 3.1 | 2014 | コンピュートシェーダー |
| ES 3.2 | 2015 | さらなる拡張機能 |

**Expo GLのサポート**: 主にOpenGL ES 2.0/3.0準拠（WebGL 2.0相当）

---

## Expo GLの内部実装

### アーキテクチャ概要

```
┌─────────────────────────────────────┐
│   React Native Component (JS)       │
│   <GLView onContextCreate={...} />  │
└────────────┬────────────────────────┘
             │
             ├─ Bridge Communication
             │
┌────────────▼────────────────────────┐
│   Native Module (iOS/Android)       │
│   - EXGLView (Objective-C/Java)     │
│   - OpenGL Context Management       │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│   OpenGL ES Runtime                 │
│   - GPU Driver Interface            │
│   - Hardware Acceleration           │
└─────────────────────────────────────┘
```

### コンポーネント構成

#### 1. JavaScript Layer
```typescript
// GLViewコンポーネント
import { GLView } from 'expo-gl';

// GLコンテキストの取得
const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // glオブジェクトはWebGL 2.0互換
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  // ...レンダリングロジック
  gl.endFrameEXP(); // フレーム終了通知
};
```

**ポイント**:
- `gl`オブジェクトはWebGL 2.0 APIに準拠
- `endFrameEXP()`は独自メソッド（フレームバッファのスワップ）

#### 2. Native Bridge Layer

**iOS実装** (Objective-C):
```objective-c
// EXGLView.m
@interface EXGLView : UIView
@property (nonatomic, strong) EAGLContext *glContext;
@end

@implementation EXGLView
- (void)createGLContext {
  self.glContext = [[EAGLContext alloc] initWithAPI:kEAGLRenderingAPIOpenGLES3];
  [EAGLContext setCurrentContext:self.glContext];
}
@end
```

**Android実装** (Java):
```java
// GLView.java
public class GLView extends GLSurfaceView {
  private class Renderer implements GLSurfaceView.Renderer {
    public void onDrawFrame(GL10 gl) {
      // JavaScript側のレンダリングコールバックを実行
    }
  }
}
```

#### 3. Context Management

Expo GLは以下を管理します:

1. **Context Creation**: OpenGL ESコンテキストの初期化
2. **Resource Management**: テクスチャ、バッファ、シェーダーの管理
3. **Frame Synchronization**: レンダリングループの同期
4. **Memory Management**: GPUメモリの割り当て・解放

---

## WebGLとの関係性

### WebGL 2.0互換性

Expo GLは**WebGL 2.0 API**を実装しており、ブラウザとネイティブ間でコードを共有できます。

#### API対応表

| 機能カテゴリ | WebGL 2.0 | Expo GL | 備考 |
|-------------|-----------|---------|------|
| Context Creation | `getContext('webgl2')` | `onContextCreate` | 取得方法が異なる |
| Shaders | ✅ 完全対応 | ✅ 完全対応 | GLSL ES 3.0 |
| Textures | ✅ | ✅ | 全形式サポート |
| Buffers | ✅ | ✅ | VBO, IBO, UBO |
| Framebuffers | ✅ | ✅ | MRT対応 |
| Transform Feedback | ✅ | ✅ | - |
| Uniform Buffer Objects | ✅ | ✅ | - |
| Sampler Objects | ✅ | ✅ | - |
| Sync Objects | ✅ | ⚠️ 部分対応 | - |
| Query Objects | ✅ | ⚠️ 部分対応 | - |

### 独自拡張機能

Expo GLは以下の独自メソッドを追加しています:

#### `gl.endFrameEXP()`
```typescript
// フレームのレンダリング完了を通知
gl.endFrameEXP();
```
- **目的**: ダブルバッファリングの管理
- **必須**: すべてのレンダリングループで呼び出す必要がある
- **WebGLとの違い**: WebGLでは不要（自動で行われる）

#### `gl.createRenderbufferWithSize()` (非推奨)
旧APIとの互換性のために残されているメソッド。

---

## レンダリングパイプライン

### 基本的なレンダリングフロー

```
1. Context Creation
   ↓
2. Resource Setup (Shaders, Buffers, Textures)
   ↓
3. Render Loop:
   ├─ Update State
   ├─ Clear Buffers
   ├─ Set Uniforms
   ├─ Draw Calls
   └─ endFrameEXP()
   ↓
4. Cleanup
```

### 詳細なパイプライン

#### Phase 1: 初期化
```typescript
const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // 1. ビューポート設定
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

  // 2. 深度テスト有効化
  gl.enable(gl.DEPTH_TEST);

  // 3. カリング設定
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);

  // 4. シェーダーコンパイル
  const program = createShaderProgram(gl, vertexShaderSource, fragmentShaderSource);

  // 5. バッファ作成
  const vertexBuffer = createBuffer(gl, vertices);

  // 6. テクスチャロード
  const texture = await loadTexture(gl, imageUri);
};
```

#### Phase 2: レンダリングループ
```typescript
const render = () => {
  // 1. クリア
  gl.clearColor(0.0, 0.0, 0.0, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // 2. シェーダープログラム選択
  gl.useProgram(program);

  // 3. ユニフォーム設定
  gl.uniformMatrix4fv(uModelViewMatrix, false, modelViewMatrix);
  gl.uniformMatrix4fv(uProjectionMatrix, false, projectionMatrix);

  // 4. 頂点属性設定
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aPosition);

  // 5. 描画
  gl.drawArrays(gl.TRIANGLES, 0, vertexCount);

  // 6. フレーム終了
  gl.endFrameEXP();

  // 7. 次フレーム予約
  requestAnimationFrame(render);
};
```

### GPU処理フロー

```
Vertex Shader Stage:
  頂点座標変換 → クリッピング → 投影
  ↓
Rasterization:
  プリミティブ組み立て → ラスタライズ
  ↓
Fragment Shader Stage:
  テクスチャサンプリング → 色計算
  ↓
Per-Fragment Operations:
  深度テスト → ブレンディング → フレームバッファ書き込み
```

---

## メモリ管理とパフォーマンス

### GPUメモリ管理

#### リソースのライフサイクル

```typescript
// 作成
const buffer = gl.createBuffer();
const texture = gl.createTexture();
const program = gl.createProgram();

// 使用
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.useProgram(program);

// 解放（重要！）
gl.deleteBuffer(buffer);
gl.deleteTexture(texture);
gl.deleteProgram(program);
```

**ベストプラクティス**:
1. 不要になったリソースは必ず削除
2. コンポーネントのアンマウント時にクリーンアップ
3. メモリリークを防ぐ

#### メモリプール戦略

```typescript
class ResourcePool {
  private buffers: WebGLBuffer[] = [];

  acquire(gl: ExpoWebGLRenderingContext): WebGLBuffer {
    return this.buffers.pop() || gl.createBuffer();
  }

  release(buffer: WebGLBuffer) {
    this.buffers.push(buffer);
  }

  cleanup(gl: ExpoWebGLRenderingContext) {
    this.buffers.forEach(b => gl.deleteBuffer(b));
    this.buffers = [];
  }
}
```

### パフォーマンス最適化

#### 1. バッチ描画
```typescript
// ❌ 悪い例: 個別に描画
objects.forEach(obj => {
  gl.bindBuffer(gl.ARRAY_BUFFER, obj.buffer);
  gl.drawArrays(gl.TRIANGLES, 0, obj.vertexCount);
});

// ✅ 良い例: バッチ化
gl.bindBuffer(gl.ARRAY_BUFFER, combinedBuffer);
gl.drawArrays(gl.TRIANGLES, 0, totalVertexCount);
```

#### 2. ステート変更の最小化
```typescript
// シェーダープログラムの切り替えを最小化
const renderByProgram = (objects: Object[]) => {
  const grouped = groupByProgram(objects);

  for (const [program, objs] of grouped) {
    gl.useProgram(program); // 一度だけ
    objs.forEach(obj => drawObject(gl, obj));
  }
};
```

#### 3. テクスチャアトラス
```typescript
// 複数の小さなテクスチャを1つの大きなテクスチャにまとめる
const atlas = createTextureAtlas(gl, [
  { id: 'sprite1', image: img1 },
  { id: 'sprite2', image: img2 },
  // ...
]);

// UV座標を調整して描画
const uvs = atlas.getUVs('sprite1');
```

#### 4. LOD (Level of Detail)
```typescript
const selectLOD = (distance: number): Mesh => {
  if (distance < 10) return highDetailMesh;
  if (distance < 50) return mediumDetailMesh;
  return lowDetailMesh;
};
```

### パフォーマンス測定

```typescript
// FPS計測
let lastTime = Date.now();
let frameCount = 0;

const measureFPS = () => {
  frameCount++;
  const currentTime = Date.now();
  const elapsed = currentTime - lastTime;

  if (elapsed >= 1000) {
    const fps = frameCount / (elapsed / 1000);
    console.log(`FPS: ${fps.toFixed(2)}`);
    frameCount = 0;
    lastTime = currentTime;
  }
};

// レンダリングループ内で呼び出す
const render = () => {
  // ... レンダリング処理
  measureFPS();
  gl.endFrameEXP();
  requestAnimationFrame(render);
};
```

### メモリ使用量の監視

```typescript
// テクスチャメモリ計算
const calculateTextureMemory = (width: number, height: number, format: number) => {
  let bytesPerPixel = 4; // RGBA
  if (format === gl.RGB) bytesPerPixel = 3;
  if (format === gl.LUMINANCE) bytesPerPixel = 1;

  return width * height * bytesPerPixel;
};

// 総メモリ使用量追跡
class MemoryTracker {
  private totalBytes = 0;

  trackTexture(width: number, height: number, format: number) {
    this.totalBytes += calculateTextureMemory(width, height, format);
  }

  getTotalMB(): number {
    return this.totalBytes / (1024 * 1024);
  }
}
```

---

## まとめ

### 重要なポイント

1. **OpenGL ES基盤**: Expo GLはOpenGL ES 2.0/3.0をベースにしている
2. **WebGL互換**: WebGL 2.0 APIとほぼ完全互換
3. **独自拡張**: `endFrameEXP()`などのネイティブ特有の機能
4. **パフォーマンス**: 適切なメモリ管理とバッチ処理が重要
5. **クロスプラットフォーム**: iOS/Android/Webで動作

### 次のステップ

- [公式仕様](./02_specifications.md)でAPI詳細を学ぶ
- [機能一覧](./04_feature_list.md)で利用可能な機能を確認
- [ハンズオン教材](./06_hands_on_tutorials.md)で実践的に学習

---

**参考資料**:
- [OpenGL ES 3.0 Specification](https://www.khronos.org/registry/OpenGL/specs/es/3.0/es_spec_3.0.pdf)
- [WebGL 2.0 Specification](https://www.khronos.org/registry/webgl/specs/latest/2.0/)
- [Expo GL Source Code](https://github.com/expo/expo/tree/main/packages/expo-gl)
