# 思想と歴史

## 目次
1. [Expo GLの誕生背景](#expo-glの誕生背景)
2. [設計思想](#設計思想)
3. [バージョン履歴](#バージョン履歴)
4. [コミュニティとエコシステム](#コミュニティとエコシステム)
5. [未来の展望](#未来の展望)

---

## Expo GLの誕生背景

### React Nativeと3Dグラフィックスの課題

#### 2015-2016年: 問題の認識

React Nativeの登場により、JavaScriptでネイティブアプリ開発が可能になりましたが、3Dグラフィックスには以下の課題がありました:

**主な課題**:
1. **OpenGLへのアクセス不足**: React Nativeは2D UIに特化
2. **ブリッジのオーバーヘッド**: JavaScriptとネイティブ間の通信コスト
3. **クロスプラットフォーム対応**: iOS/Androidで異なる実装
4. **Webとの互換性**: ブラウザのWebGLとコードを共有できない

```
課題認識の時期
├─ React Native登場 (2015年3月)
├─ WebGL 2.0仕様策定 (2017年1月)
└─ モバイル3Dグラフィックスの需要増加
```

#### 既存ソリューションの限界

**react-native-webgl (初期試み)**:
- WebView内でWebGLを実行
- パフォーマンスが低い
- ネイティブとの統合が困難

**個別のネイティブモジュール**:
- プラットフォームごとに実装が必要
- メンテナンスコストが高い
- コミュニティで共有しにくい

### Expoチームの解決策

#### 2016-2017年: Expo GLの開発開始

**開発チーム**: Expo (旧Exponent)
- **Charlie Cheever**: 共同創業者
- **James Ide**: 技術リーダー
- コミュニティコントリビューター

**開発動機**:
1. Expo SDK全体でのグラフィックス能力強化
2. WebGL標準への準拠によるコード再利用
3. 開発者体験の向上
4. AR/VR需要への対応

#### 設計目標

```typescript
// 理想的なAPI設計
import { GLView } from 'expo-gl';

// 目標1: シンプルなAPI
<GLView onContextCreate={gl => {
  // 目標2: WebGL互換
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  // 目標3: パフォーマンス
  gl.endFrameEXP(); // ネイティブ最適化
}} />
```

**3つの柱**:
1. **シンプルさ**: 最小限のボイラープレート
2. **互換性**: WebGL 2.0準拠
3. **パフォーマンス**: ネイティブレベルの速度

---

## 設計思想

### コア哲学

#### 1. "Write Once, Render Anywhere"

WebGL APIを採用することで、同じコードがどこでも動作:

```typescript
// 同じコードがiOS/Android/Webで動作
const renderScene = (gl: ExpoWebGLRenderingContext) => {
  // WebGL標準API
  gl.viewport(0, 0, width, height);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // シェーダー、バッファ、描画処理
  // すべてクロスプラットフォーム
};
```

**利点**:
- コード再利用率の最大化
- 学習コストの削減
- ブラウザ向けライブラリ(Three.js等)の活用

#### 2. "Performance by Default"

ネイティブレベルのパフォーマンスを標準で提供:

**実装戦略**:
```
JavaScript Layer
    ↓ (最小限の通信)
Native GL Context
    ↓ (直接アクセス)
GPU Hardware
```

**最適化手法**:
- **Direct Binding**: OpenGL関数への直接バインディング
- **Batch Processing**: コマンドバッファリング
- **Zero-Copy**: テクスチャデータの効率的転送
- **Hardware Acceleration**: GPU機能のフル活用

```typescript
// 内部的な最適化例（概念）
class ExpoGLContext {
  private commandBuffer: Command[] = [];

  // コマンドをバッファリング
  drawArrays(mode: number, first: number, count: number) {
    this.commandBuffer.push({ type: 'drawArrays', mode, first, count });
  }

  // endFrameEXP()でバッチ実行
  endFrameEXP() {
    this.flushCommands(); // ネイティブへ一括送信
    this.swapBuffers();   // フレームバッファスワップ
  }
}
```

#### 3. "Developer Experience First"

開発者の生産性を最優先:

**エラー処理**:
```typescript
// 詳細なエラーメッセージ
const shader = gl.createShader(gl.VERTEX_SHADER);
gl.shaderSource(shader, shaderSource);
gl.compileShader(shader);

if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
  const log = gl.getShaderInfoLog(shader);
  console.error('Shader compilation failed:', log);
  // ↑ 具体的なエラー行と内容を表示
}
```

**TypeScript対応**:
```typescript
// 完全な型定義
interface ExpoWebGLRenderingContext extends WebGL2RenderingContext {
  endFrameEXP(): void;
  // 型安全なAPI
}
```

**デバッグサポート**:
```typescript
// 開発モードでの検証
if (__DEV__) {
  const error = gl.getError();
  if (error !== gl.NO_ERROR) {
    console.warn('GL Error:', getErrorString(error));
  }
}
```

#### 4. "Progressive Enhancement"

基本機能から高度な機能へ段階的に:

```typescript
// レベル1: 基本的な2D描画
const basicRender = (gl) => {
  gl.clearColor(1, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
};

// レベル2: テクスチャ付き2D
const texturedRender = (gl) => {
  // テクスチャ読み込み・描画
};

// レベル3: 3Dシーン
const scene3D = (gl) => {
  // 3Dモデル、ライティング、シャドウ
};

// レベル4: 高度なエフェクト
const advancedEffects = (gl) => {
  // ポストプロセス、パーティクル、物理演算
};
```

### アーキテクチャの原則

#### レイヤー分離

```
┌─────────────────────────────────┐
│  Application Layer              │  ← ユーザーコード
│  (React Components, Business)   │
├─────────────────────────────────┤
│  Expo GL API Layer              │  ← Expo GL
│  (WebGL 2.0 Compatible)         │
├─────────────────────────────────┤
│  Native Bridge Layer            │  ← ネイティブバインディング
│  (iOS: Objective-C, Swift)      │
│  (Android: Java, Kotlin)        │
├─────────────────────────────────┤
│  Platform GL Layer              │  ← OS提供
│  (iOS: OpenGL ES, Metal)        │
│  (Android: OpenGL ES, Vulkan)   │
└─────────────────────────────────┘
```

**責任分離**:
- **Application**: ビジネスロジック
- **Expo GL API**: 標準化されたインターフェース
- **Native Bridge**: プラットフォーム抽象化
- **Platform GL**: ハードウェアアクセス

---

## バージョン履歴

### 主要マイルストーン

#### v1.0 (2017年初頭)
**初回リリース**

```javascript
// 初期API
import Exponent from 'exponent';

const { GLView } = Exponent;

// 基本的な機能のみ
<GLView onContextCreate={(gl) => {
  // WebGL 1.0相当
}} />
```

**特徴**:
- WebGL 1.0互換
- iOS/Android基本サポート
- 限定的なテクスチャサポート

#### v2.0 - v4.0 (2017-2018年)
**機能拡張期**

**v2.0**:
- カメラテクスチャ統合
- `GLView.createCameraTextureAsync()`

**v3.0**:
- パフォーマンス改善
- メモリ管理の最適化

**v4.0**:
- TypeScript型定義追加
- エラーハンドリング強化

#### v5.0 - v7.0 (2018-2019年)
**WebGL 2.0対応**

```typescript
// v5.0+
import { GLView } from 'expo-gl';

const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // WebGL 2.0機能
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  // Transform Feedback
  const tf = gl.createTransformFeedback();

  // UBO対応
  const ubo = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
};
```

**主要アップデート**:
- WebGL 2.0完全互換
- VAO、UBO、Transform Feedback
- 3Dテクスチャサポート
- MSAAサポート

#### v8.0 - v10.0 (2019-2020年)
**安定化とパフォーマンス**

**v8.0**:
- Metal backend (iOS)
- パフォーマンス大幅向上

**v9.0**:
- Expo SDK統合改善
- React Native 0.60+対応

**v10.0**:
- `expo-asset`との統合強化
- `expo-camera`連携改善

#### v11.0 - v14.0 (2020-2023年)
**現代化とエコシステム**

**v11.0**:
- React Native 0.63+対応
- Turbo Module準備

**v12.0**:
- `@react-three/fiber`公式サポート
- Three.jsエコシステム統合

**v13.0**:
- Expo SDK 46+対応
- パフォーマンス監視ツール

**v14.0**:
- Expo SDK 48+対応
- React Native 0.71+対応

#### v15.0+ (2023年-)
**最新版**

```typescript
// 現在のAPI
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';

export default function App() {
  return (
    <GLView
      style={{ flex: 1 }}
      onContextCreate={handleContextCreate}
      msaaSamples={4}
    />
  );
}

const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
  // 最新機能すべて利用可能
};
```

**特徴**:
- Expo SDK 50+
- React Native 0.73+
- 安定したWebGL 2.0サポート
- Three.js、Babylon.js等完全統合

### バージョン対応表

| Expo GL | Expo SDK | React Native | OpenGL ES | 主な機能 |
|---------|----------|--------------|-----------|---------|
| v1.0-4.0 | SDK 15-25 | 0.42-0.54 | 2.0 | WebGL 1.0 |
| v5.0-7.0 | SDK 26-32 | 0.55-0.59 | 2.0/3.0 | WebGL 2.0 |
| v8.0-10.0 | SDK 33-38 | 0.59-0.62 | 3.0 | Metal backend |
| v11.0-14.0 | SDK 39-48 | 0.63-0.71 | 3.0 | Three.js統合 |
| v15.0+ | SDK 49+ | 0.72+ | 3.0 | 現行版 |

---

## コミュニティとエコシステム

### コミュニティの成長

#### 統計データ

```
GitHub Stars (expo/expo):
2017: ~5,000
2019: ~10,000
2021: ~15,000
2023: ~25,000+

Weekly Downloads (expo-gl):
2018: ~1,000
2020: ~10,000
2022: ~50,000
2024: ~100,000+
```

### エコシステム統合

#### Three.js

**@react-three/fiber**: React reconcilerによるThree.js統合

```typescript
import { Canvas } from '@react-three/fiber';
import { GLView } from 'expo-gl';

// ネイティブで Three.js が動作
export default function ThreeScene() {
  return (
    <Canvas gl={(canvas) => {
      const gl = canvas.getContext('webgl2');
      return gl;
    }}>
      <mesh>
        <boxGeometry />
        <meshStandardMaterial color="orange" />
      </mesh>
    </Canvas>
  );
}
```

#### Babylon.js

```typescript
import { Engine, Scene } from '@babylonjs/core';
import { GLView } from 'expo-gl';

const onContextCreate = async (gl) => {
  const engine = new Engine(gl, true);
  const scene = new Scene(engine);

  // Babylon.jsシーン構築
  engine.runRenderLoop(() => {
    scene.render();
    gl.endFrameEXP();
  });
};
```

#### expo-three

Expo専用のThree.jsヘルパー:

```typescript
import { Renderer, TextureLoader } from 'expo-three';

const onContextCreate = async (gl) => {
  const renderer = new Renderer({ gl });
  const scene = new THREE.Scene();

  // Expoアセット読み込み
  const texture = await new TextureLoader().loadAsync(
    require('./texture.png')
  );
};
```

### 主要なユースケース

#### 1. ゲーム開発
- 2D/3Dゲームエンジン
- カジュアルゲーム
- パズルゲーム

#### 2. データビジュアライゼーション
- 3Dグラフ・チャート
- 地理空間データ
- 科学的可視化

#### 3. AR/VRアプリケーション
- 拡張現実体験
- 仮想ツアー
- 教育コンテンツ

#### 4. クリエイティブツール
- 画像編集
- フィルター・エフェクト
- アニメーション

#### 5. 産業アプリケーション
- CAD/CAMビューワー
- 3Dモデルプレビュー
- シミュレーション

### コミュニティプロジェクト例

**人気プロジェクト**:
1. **expo-three-ar**: AR統合
2. **expo-game-engine**: 2Dゲームエンジン
3. **react-native-3d-model-view**: 3Dモデルビューワー
4. **expo-pixelate**: ピクセルアートエディタ

---

## 未来の展望

### 短期ロードマップ (2024-2025)

#### 1. パフォーマンス向上
```typescript
// 予定: Turbo Module完全対応
import { GLView } from 'expo-gl';

// JSIベースの直接呼び出し
// ブリッジオーバーヘッド削減
```

#### 2. WebGPU統合
```typescript
// 将来: WebGPU API対応
const gpu = navigator.gpu;
const adapter = await gpu.requestAdapter();
const device = await adapter.requestDevice();
```

### 中期ビジョン (2025-2027)

#### 1. Vulkan/Metalネイティブサポート
- より低レベルなGPUアクセス
- さらなるパフォーマンス向上
- 最新GPU機能の活用

#### 2. AI/ML統合
```typescript
// 将来: GPU Compute活用
import { GLCompute } from 'expo-gl';

const compute = new GLCompute(gl);
await compute.runInference(model, input);
```

#### 3. XR (AR/VR) 強化
- WebXR API対応
- 空間コンピューティング
- Vision Pro等の新デバイス対応

### 長期展望 (2027+)

#### テクノロジートレンド

1. **メタバース対応**
   - 大規模3D世界
   - リアルタイム通信
   - クロスプラットフォームアバター

2. **AI生成コンテンツ**
   - プロシージャル生成
   - リアルタイムレンダリング
   - インタラクティブNPC

3. **次世代ハードウェア**
   - AR/VRグラス
   - ホログラフィックディスプレイ
   - ニューラルインターフェース

---

## まとめ

### Expo GLの軌跡

```
2017: 誕生 → WebGL互換を目指す
2018: 成長 → WebGL 2.0対応
2019: 成熟 → エコシステム拡大
2020: 安定 → 産業利用開始
2023: 革新 → 次世代技術統合
```

### コアバリュー

1. **オープン**: オープンソース、透明な開発
2. **標準準拠**: WebGL標準に忠実
3. **開発者ファースト**: DX最優先
4. **コミュニティ駆動**: フィードバック重視
5. **将来志向**: 最新技術への適応

### 次のステップ

- [機能一覧](./04_feature_list.md)で具体的な機能を確認
- [各機能詳細](./05_feature_details.md)で実装方法を学習
- [ハンズオン教材](./06_hands_on_tutorials.md)で実践

---

**参考リソース**:
- [Expo Blog](https://blog.expo.dev/)
- [GitHub Releases](https://github.com/expo/expo/releases)
- [Expo Forums - GL Discussions](https://forums.expo.dev/)
