# 公式仕様

## 目次
1. [APIリファレンス](#apiリファレンス)
2. [サポートされるOpenGL ES機能](#サポートされるopengl-es機能)
3. [プラットフォーム別の違い](#プラットフォーム別の違い)
4. [パフォーマンス仕様](#パフォーマンス仕様)
5. [制約と制限](#制約と制限)

---

## APIリファレンス

### GLView Component

Expo GLの中核となるReactコンポーネント。

#### Props

```typescript
interface GLViewProps {
  // GLコンテキスト作成時のコールバック
  onContextCreate?: (gl: ExpoWebGLRenderingContext) => void;

  // コンテキスト作成失敗時のコールバック
  onContextCreateError?: (error: Error) => void;

  // MSAA (Multi-Sample Anti-Aliasing) サンプル数
  msaaSamples?: number; // 0, 2, 4, 8 (default: 4)

  // View props
  style?: ViewStyle;

  // ネイティブイベント
  nativeRef_EXPERIMENTAL?: React.Ref<any>;
}
```

#### 使用例

```typescript
import { GLView } from 'expo-gl';
import { View, StyleSheet } from 'react-native';

export default function MyGLComponent() {
  return (
    <View style={styles.container}>
      <GLView
        style={styles.glView}
        onContextCreate={onContextCreate}
        msaaSamples={4}
      />
    </View>
  );
}

const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // GLコンテキストが利用可能
  console.log('GL Version:', gl.getParameter(gl.VERSION));
  console.log('Drawing Buffer Size:',
    gl.drawingBufferWidth,
    gl.drawingBufferHeight
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  glView: { flex: 1 },
});
```

---

### ExpoWebGLRenderingContext

WebGL 2.0互換のGLコンテキストオブジェクト。

#### 継承関係

```
ExpoWebGLRenderingContext extends WebGL2RenderingContext
  ├─ WebGLRenderingContext (WebGL 1.0)
  └─ 追加メソッド (Expo独自)
```

#### Expo独自メソッド

##### `endFrameEXP()`

```typescript
gl.endFrameEXP(): void
```

現在のフレームのレンダリング完了を通知し、フレームバッファをスワップします。

**重要**: すべてのレンダリングループで必ず呼び出す必要があります。

```typescript
const render = () => {
  // レンダリング処理
  gl.clear(gl.COLOR_BUFFER_BIT);
  // ... 描画コマンド

  // フレーム終了（必須）
  gl.endFrameEXP();

  requestAnimationFrame(render);
};
```

##### `endFrameWithRenderTargetEXP(framebuffer)`

```typescript
gl.endFrameWithRenderTargetEXP(framebuffer: WebGLFramebuffer): void
```

特定のフレームバッファをレンダリングターゲットとして終了します。

```typescript
// オフスクリーンレンダリング
const fbo = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

// レンダリング
// ...

// 完了
gl.endFrameWithRenderTargetEXP(fbo);
```

---

## サポートされるOpenGL ES機能

### WebGL 2.0 完全互換機能

#### Shader関連

| API | 説明 | サポート |
|-----|------|---------|
| `createShader()` | シェーダーオブジェクト作成 | ✅ |
| `shaderSource()` | シェーダーソース設定 | ✅ |
| `compileShader()` | シェーダーコンパイル | ✅ |
| `createProgram()` | プログラムオブジェクト作成 | ✅ |
| `attachShader()` | シェーダーアタッチ | ✅ |
| `linkProgram()` | プログラムリンク | ✅ |
| `useProgram()` | プログラム使用 | ✅ |
| `getShaderParameter()` | シェーダー情報取得 | ✅ |
| `getShaderInfoLog()` | コンパイルログ取得 | ✅ |

**対応シェーダー言語**: GLSL ES 3.0 / GLSL ES 1.0

```glsl
#version 300 es
precision highp float;

in vec3 aPosition;
in vec2 aTexCoord;

out vec2 vTexCoord;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

void main() {
  gl_Position = uProjectionMatrix * uModelViewMatrix * vec4(aPosition, 1.0);
  vTexCoord = aTexCoord;
}
```

#### Buffer関連

| API | 説明 | サポート |
|-----|------|---------|
| `createBuffer()` | バッファ作成 | ✅ |
| `bindBuffer()` | バッファバインド | ✅ |
| `bufferData()` | バッファデータ設定 | ✅ |
| `bufferSubData()` | バッファ部分更新 | ✅ |
| `deleteBuffer()` | バッファ削除 | ✅ |
| `getBufferParameter()` | バッファ情報取得 | ✅ |

**対応バッファタイプ**:
- `ARRAY_BUFFER`: 頂点データ
- `ELEMENT_ARRAY_BUFFER`: インデックスデータ
- `COPY_READ_BUFFER`: コピー元
- `COPY_WRITE_BUFFER`: コピー先
- `TRANSFORM_FEEDBACK_BUFFER`: Transform Feedback
- `UNIFORM_BUFFER`: ユニフォームバッファ
- `PIXEL_PACK_BUFFER`: ピクセル読み取り
- `PIXEL_UNPACK_BUFFER`: ピクセル転送

#### Texture関連

| API | 説明 | サポート |
|-----|------|---------|
| `createTexture()` | テクスチャ作成 | ✅ |
| `bindTexture()` | テクスチャバインド | ✅ |
| `texImage2D()` | 2Dテクスチャ設定 | ✅ |
| `texImage3D()` | 3Dテクスチャ設定 | ✅ |
| `texSubImage2D()` | 2Dテクスチャ部分更新 | ✅ |
| `texSubImage3D()` | 3Dテクスチャ部分更新 | ✅ |
| `compressedTexImage2D()` | 圧縮テクスチャ | ✅ |
| `copyTexImage2D()` | フレームバッファからコピー | ✅ |
| `generateMipmap()` | ミップマップ生成 | ✅ |
| `texParameteri/f()` | テクスチャパラメータ設定 | ✅ |

**対応テクスチャフォーマット**:

内部フォーマット:
- `RGB`, `RGBA`, `LUMINANCE`, `LUMINANCE_ALPHA`, `ALPHA`
- `R8`, `RG8`, `RGB8`, `RGBA8`
- `R16F`, `RG16F`, `RGB16F`, `RGBA16F`
- `R32F`, `RG32F`, `RGB32F`, `RGBA32F`
- `DEPTH_COMPONENT16`, `DEPTH_COMPONENT24`, `DEPTH_COMPONENT32F`
- `DEPTH24_STENCIL8`

圧縮フォーマット (デバイス依存):
- `COMPRESSED_RGB_S3TC_DXT1_EXT`
- `COMPRESSED_RGBA_S3TC_DXT5_EXT`
- `COMPRESSED_RGB_PVRTC_4BPPV1_IMG`
- `COMPRESSED_RGBA_PVRTC_4BPPV1_IMG`
- `COMPRESSED_RGB_ETC1_WEBGL`

#### Framebuffer関連

| API | 説明 | サポート |
|-----|------|---------|
| `createFramebuffer()` | フレームバッファ作成 | ✅ |
| `bindFramebuffer()` | フレームバッファバインド | ✅ |
| `framebufferTexture2D()` | テクスチャアタッチ | ✅ |
| `framebufferTextureLayer()` | テクスチャレイヤーアタッチ | ✅ |
| `framebufferRenderbuffer()` | レンダーバッファアタッチ | ✅ |
| `checkFramebufferStatus()` | ステータス確認 | ✅ |
| `readPixels()` | ピクセル読み取り | ✅ |
| `blitFramebuffer()` | フレームバッファコピー | ✅ |

**Multiple Render Targets (MRT)対応**:
```typescript
const attachments = [
  gl.COLOR_ATTACHMENT0,
  gl.COLOR_ATTACHMENT1,
  gl.COLOR_ATTACHMENT2,
  gl.COLOR_ATTACHMENT3,
];
gl.drawBuffers(attachments);
```

#### Vertex Array Objects (VAO)

| API | 説明 | サポート |
|-----|------|---------|
| `createVertexArray()` | VAO作成 | ✅ |
| `bindVertexArray()` | VAOバインド | ✅ |
| `deleteVertexArray()` | VAO削除 | ✅ |
| `isVertexArray()` | VAO確認 | ✅ |

```typescript
// VAOの使用例
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

// 頂点属性設定
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(0);

gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
gl.enableVertexAttribArray(1);

// 使用時
gl.bindVertexArray(vao);
gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
```

#### Transform Feedback

| API | 説明 | サポート |
|-----|------|---------|
| `createTransformFeedback()` | TF作成 | ✅ |
| `bindTransformFeedback()` | TFバインド | ✅ |
| `beginTransformFeedback()` | TF開始 | ✅ |
| `endTransformFeedback()` | TF終了 | ✅ |
| `transformFeedbackVaryings()` | 出力変数指定 | ✅ |

```typescript
// Transform Feedbackの使用
const tf = gl.createTransformFeedback();
gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf);

gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, outputBuffer);

gl.beginTransformFeedback(gl.POINTS);
gl.drawArrays(gl.POINTS, 0, count);
gl.endTransformFeedback();
```

#### Uniform Buffer Objects (UBO)

```typescript
// UBOの使用例
const ubo = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
gl.bufferData(gl.UNIFORM_BUFFER, uniformData, gl.DYNAMIC_DRAW);

// ブロックインデックス取得
const blockIndex = gl.getUniformBlockIndex(program, 'Matrices');

// バインディングポイント設定
gl.uniformBlockBinding(program, blockIndex, 0);
gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
```

#### Sampler Objects

```typescript
// サンプラーオブジェクトの使用
const sampler = gl.createSampler();
gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

gl.bindSampler(0, sampler);
```

---

## プラットフォーム別の違い

### iOS

#### サポート状況
- **OpenGL ES バージョン**: 3.0 完全対応
- **Metal バックエンド**: iOS 12+で使用可能
- **パフォーマンス**: 優秀（Apple GPU最適化）

#### 特徴
```typescript
// iOSでの最適化設定
const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // MSAA設定（iOS GPU最適化）
  gl.getParameter(gl.SAMPLES); // 4 (default)

  // 高精度浮動小数点サポート
  const highp = gl.getShaderPrecisionFormat(
    gl.FRAGMENT_SHADER,
    gl.HIGH_FLOAT
  );
  console.log('iOS highp precision:', highp.precision);
};
```

#### 制限事項
- Compute Shader: 非対応（OpenGL ES 3.1機能）
- 一部のテクスチャ圧縮: PVRTC推奨

### Android

#### サポート状況
- **OpenGL ES バージョン**: 2.0 / 3.0 / 3.1 (デバイス依存)
- **Vulkan バックエンド**: Android 7.0+ (一部デバイス)
- **パフォーマンス**: デバイスにより大きく異なる

#### 特徴
```typescript
const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // Android GLバージョン確認
  const version = gl.getParameter(gl.VERSION);
  console.log('Android GL Version:', version);
  // 例: "OpenGL ES 3.0" or "OpenGL ES 2.0"

  // 拡張機能確認
  const extensions = gl.getSupportedExtensions();
  console.log('Supported Extensions:', extensions);
};
```

#### デバイス別対応

| デバイスクラス | OpenGL ES | 推奨設定 |
|--------------|-----------|---------|
| ハイエンド | 3.1+ | 最高品質 |
| ミドルレンジ | 3.0 | 標準品質 |
| ローエンド | 2.0 | 軽量設定 |

```typescript
// デバイス適応型設定
const getQualitySettings = (gl: ExpoWebGLRenderingContext) => {
  const version = gl.getParameter(gl.VERSION);

  if (version.includes('3.1')) {
    return {
      msaa: 8,
      textureSize: 2048,
      shadowQuality: 'high',
    };
  } else if (version.includes('3.0')) {
    return {
      msaa: 4,
      textureSize: 1024,
      shadowQuality: 'medium',
    };
  } else {
    return {
      msaa: 0,
      textureSize: 512,
      shadowQuality: 'low',
    };
  }
};
```

### Web

#### サポート状況
- **WebGL バージョン**: 2.0 / 1.0 (ブラウザ依存)
- **パフォーマンス**: ネイティブより低い
- **制限**: セキュリティ制約あり

#### 特徴
```typescript
// Web環境での検出
import { Platform } from 'react-native';

const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  if (Platform.OS === 'web') {
    // Web特有の処理
    console.log('Running on Web');

    // CORS制約に注意
    // 外部画像読み込み時はcrossOrigin設定必要
  }
};
```

#### 制限事項
- `endFrameEXP()`: Web環境では効果なし（互換性のため残存）
- CORS制約: 外部リソースアクセス制限
- パフォーマンス: ネイティブの60-80%程度

---

## パフォーマンス仕様

### フレームレート目標

| プラットフォーム | 目標FPS | 最小FPS |
|----------------|---------|---------|
| iOS (iPhone 12+) | 60 | 30 |
| Android (高性能) | 60 | 30 |
| Android (低性能) | 30 | 20 |
| Web | 60 | 24 |

### 描画性能

#### 頂点処理能力

| デバイス | 頂点数/フレーム | 三角形数/フレーム |
|---------|---------------|----------------|
| iPhone 13 Pro | ~2M | ~700K |
| Galaxy S21 | ~1.5M | ~500K |
| ミドルレンジ | ~500K | ~150K |
| ローエンド | ~200K | ~50K |

#### テクスチャサイズ制限

```typescript
const getMaxTextureSize = (gl: ExpoWebGLRenderingContext): number => {
  return gl.getParameter(gl.MAX_TEXTURE_SIZE);
};

// 一般的な値:
// - iOS: 8192 or 16384
// - Android High-end: 8192
// - Android Low-end: 2048-4096
```

### メモリ制限

```typescript
// 推奨メモリ使用量
const memoryLimits = {
  ios: {
    textures: 256 * 1024 * 1024, // 256MB
    buffers: 64 * 1024 * 1024,   // 64MB
  },
  android: {
    highEnd: {
      textures: 128 * 1024 * 1024,
      buffers: 32 * 1024 * 1024,
    },
    lowEnd: {
      textures: 64 * 1024 * 1024,
      buffers: 16 * 1024 * 1024,
    },
  },
};
```

### ベンチマーク

```typescript
// シンプルなベンチマーク
class GLBenchmark {
  async measureDrawCallPerformance(
    gl: ExpoWebGLRenderingContext,
    vertexCount: number,
    iterations: number
  ): Promise<number> {
    const start = performance.now();

    for (let i = 0; i < iterations; i++) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
      gl.endFrameEXP();
    }

    const end = performance.now();
    return (end - start) / iterations; // ms/frame
  }
}
```

---

## 制約と制限

### 技術的制約

#### 1. 同時アクティブGLView数
```typescript
// 推奨: 1画面につき1つのGLView
// 最大: 2-3個（パフォーマンス低下あり）

// ❌ 避けるべき
<View>
  <GLView style={{flex: 1}} onContextCreate={ctx1} />
  <GLView style={{flex: 1}} onContextCreate={ctx2} />
  <GLView style={{flex: 1}} onContextCreate={ctx3} />
</View>

// ✅ 推奨
<GLView style={{flex: 1}} onContextCreate={renderMultipleScenes} />
```

#### 2. テクスチャユニット数

```typescript
const maxTextureUnits = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
// 一般的に 8-32 (デバイス依存)

// 使用例
for (let i = 0; i < Math.min(textures.length, maxTextureUnits); i++) {
  gl.activeTexture(gl.TEXTURE0 + i);
  gl.bindTexture(gl.TEXTURE_2D, textures[i]);
}
```

#### 3. Uniform変数制限

```typescript
const maxVertexUniforms = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS);
const maxFragmentUniforms = gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS);

console.log('Max Vertex Uniforms:', maxVertexUniforms); // 通常 256-1024
console.log('Max Fragment Uniforms:', maxFragmentUniforms); // 通常 256-1024
```

#### 4. Varying変数制限

```typescript
const maxVaryings = gl.getParameter(gl.MAX_VARYING_VECTORS);
console.log('Max Varyings:', maxVaryings); // 通常 8-32
```

### セキュリティ制約

#### クロスオリジン制約 (Web)
```typescript
// 外部画像読み込み
const loadTexture = async (gl: ExpoWebGLRenderingContext, url: string) => {
  const image = new Image();
  image.crossOrigin = 'anonymous'; // CORS対応
  image.src = url;

  await new Promise((resolve) => {
    image.onload = resolve;
  });

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

  return texture;
};
```

### ベストプラクティス

1. **リソース管理**: 必ず`delete*()`で解放
2. **エラーチェック**: `getError()`で定期確認
3. **プラットフォーム対応**: 機能検出を実施
4. **パフォーマンス**: バッチ処理を優先
5. **メモリ**: 使用量を監視

---

## まとめ

### 対応状況まとめ

| 機能カテゴリ | iOS | Android | Web |
|------------|-----|---------|-----|
| OpenGL ES 2.0 | ✅ | ✅ | ✅ |
| OpenGL ES 3.0 | ✅ | ✅¹ | ✅² |
| WebGL 2.0 API | ✅ | ✅ | ✅ |
| MSAA | ✅ | ✅ | ⚠️ |
| Transform Feedback | ✅ | ✅¹ | ✅² |
| UBO | ✅ | ✅¹ | ✅² |

¹ デバイス依存
² ブラウザ依存

### 次のステップ

- [思想と歴史](./03_philosophy_history.md)でExpo GLの背景を学ぶ
- [機能一覧](./04_feature_list.md)で実装可能な機能を確認
- [ハンズオン教材](./06_hands_on_tutorials.md)で実践

---

**参考資料**:
- [Expo GL API Reference](https://docs.expo.dev/versions/latest/sdk/gl-view/)
- [WebGL 2.0 Specification](https://www.khronos.org/registry/webgl/specs/latest/2.0/)
