# Expo GL Examples

このディレクトリには、Expo GLの様々な機能を学ぶための実践的な例が含まれています。

## 📁 ディレクトリ構成

```
examples/
├── 01_basic/           # 基礎例
│   ├── ColorClearExample.tsx
│   ├── TriangleExample.tsx
│   └── TexturedQuadExample.tsx
├── 02_intermediate/    # 中級例
│   ├── RotatingCubeExample.tsx
│   ├── LightingExample.tsx
│   └── MultitextureExample.tsx
└── 03_advanced/        # 上級例
    ├── ParticleSystemExample.tsx
    ├── DeferredRenderingExample.tsx
    └── PostProcessExample.tsx
```

## 🚀 実行方法

### 個別の例を実行

```typescript
// App.tsx
import ColorClearExample from './examples/01_basic/ColorClearExample';

export default function App() {
  return <ColorClearExample />;
}
```

### すべての例をナビゲーション可能にする

```typescript
// App.tsx
import React from 'react';
import { FlatList, TouchableOpacity, Text, StyleSheet } from 'react-native';

const examples = [
  { id: '1', name: 'Color Clear', component: ColorClearExample },
  { id: '2', name: 'Triangle', component: TriangleExample },
  // ... 他の例
];

export default function App() {
  const [selected, setSelected] = React.useState(null);

  if (selected) {
    const Component = selected.component;
    return <Component />;
  }

  return (
    <FlatList
      data={examples}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.item}
          onPress={() => setSelected(item)}
        >
          <Text style={styles.text}>{item.name}</Text>
        </TouchableOpacity>
      )}
      keyExtractor={item => item.id}
    />
  );
}
```

## 📚 例の説明

### 01_basic: 基礎例

#### ColorClearExample
- **難易度**: ⭐
- **学習内容**: GLViewの基本、クリア操作
- **時間**: 15分

#### TriangleExample
- **難易度**: ⭐⭐
- **学習内容**: シェーダー、バッファ、描画
- **時間**: 1時間

#### TexturedQuadExample
- **難易度**: ⭐⭐
- **学習内容**: テクスチャローディング、UV座標
- **時間**: 1-2時間

### 02_intermediate: 中級例

#### RotatingCubeExample
- **難易度**: ⭐⭐⭐
- **学習内容**: 3D変換、行列演算、深度テスト
- **時間**: 3-4時間

#### LightingExample
- **難易度**: ⭐⭐⭐
- **学習内容**: ライティング計算、法線、シェーディング
- **時間**: 3-4時間

### 03_advanced: 上級例

#### ParticleSystemExample
- **難易度**: ⭐⭐⭐⭐
- **学習内容**: Transform Feedback、インスタンス描画
- **時間**: 6-8時間

#### DeferredRenderingExample
- **難易度**: ⭐⭐⭐⭐⭐
- **学習内容**: MRT、G-Buffer、遅延レンダリング
- **時間**: 8-12時間

## 🎓 推奨学習順序

1. **Week 1: 基礎**
   - Day 1-2: ColorClearExample
   - Day 3-5: TriangleExample
   - Day 6-7: TexturedQuadExample

2. **Week 2-3: 中級**
   - Day 8-12: RotatingCubeExample
   - Day 13-17: LightingExample
   - Day 18-21: その他の中級例

3. **Week 4+: 上級**
   - 各例に1-2週間

## 💡 Tips

### デバッグ

```typescript
// GLエラーチェック
function checkGLError(gl: ExpoWebGLRenderingContext, label: string) {
  const error = gl.getError();
  if (error !== gl.NO_ERROR) {
    console.error(`GL Error at ${label}:`, error);
  }
}
```

### パフォーマンス測定

```typescript
let lastTime = Date.now();
let frameCount = 0;

const measureFPS = () => {
  frameCount++;
  const now = Date.now();
  if (now - lastTime >= 1000) {
    console.log(`FPS: ${frameCount}`);
    frameCount = 0;
    lastTime = now;
  }
};
```

## 📖 参考資料

- [ハンズオン教材](../docs/06_hands_on_tutorials.md)
- [機能詳細](../docs/05_feature_details.md)
- [公式仕様](../docs/02_specifications.md)

## 🤝 コントリビューション

新しい例の追加やバグ修正は歓迎します！
