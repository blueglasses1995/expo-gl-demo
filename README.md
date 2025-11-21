# Expo GL 包括的学習カリキュラム

Expo GLの技術的原理から実践的なハンズオンまで、体系的に学べる完全なカリキュラムです。

## 📚 カリキュラム構成

### 基礎編
1. [技術的原理とアーキテクチャ](./docs/01_technical_principles.md)
   - OpenGL ESの基礎
   - Expo GLの内部実装
   - WebGLとの関係性
   - レンダリングパイプライン

2. [公式仕様](./docs/02_specifications.md)
   - APIリファレンス
   - サポートされるOpenGL ES機能
   - プラットフォーム別の違い
   - パフォーマンス仕様

3. [思想と歴史](./docs/03_philosophy_history.md)
   - Expo GLの誕生背景
   - 設計思想
   - バージョン履歴
   - コミュニティとエコシステム

### 機能編
4. [機能一覧](./docs/04_feature_list.md)
   - 全機能カタログ
   - 機能マトリックス
   - 使用頻度別分類

5. [各機能詳細](./docs/05_feature_details.md)
   - 各機能の詳細説明
   - APIドキュメント
   - ベストプラクティス
   - トラブルシューティング

### 実践編
6. [ハンズオン教材](./docs/06_hands_on_tutorials.md)
   - 初級チュートリアル
   - 中級プロジェクト
   - 上級実装例
   - 実務パターン

## 🚀 クイックスタート

### 環境構築
```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm start

# プラットフォーム別起動
npm run ios      # iOS
npm run android  # Android
npm run web      # Web
```

### 前提知識
- JavaScript/TypeScriptの基礎
- React/React Nativeの基本
- 3Dグラフィックスの基本概念（推奨）

## 📖 学習の進め方

### 推奨学習パス

#### 初心者向け（1-2週間）
1. 技術的原理を理解（1-2日）
2. 公式仕様を確認（1日）
3. 基本的な機能を学習（2-3日）
4. 初級ハンズオン実施（3-5日）

#### 中級者向け（2-3週間）
1. 全機能の詳細を把握（3-4日）
2. 中級プロジェクトに取り組む（7-10日）
3. パフォーマンス最適化を学ぶ（3-4日）

#### 上級者向け（3-4週間）
1. 内部実装の深掘り（5-7日）
2. 上級実装例の研究（7-10日）
3. 実務プロジェクトの構築（7-10日）

## 🎯 学習目標

### 基礎レベル
- [ ] Expo GLの基本概念を理解
- [ ] シンプルな2D描画ができる
- [ ] テクスチャを扱える
- [ ] 基本的なシェーダーを書ける

### 中級レベル
- [ ] 3Dオブジェクトをレンダリングできる
- [ ] カスタムシェーダーを実装できる
- [ ] カメラと統合できる
- [ ] アニメーションを実装できる

### 上級レベル
- [ ] 複雑な3Dシーンを構築できる
- [ ] パフォーマンス最適化ができる
- [ ] カスタムエフェクトを実装できる
- [ ] 実務レベルのアプリを開発できる

## 📁 プロジェクト構成

```
expo-gl-demo/
├── docs/                          # カリキュラムドキュメント
│   ├── 01_technical_principles.md
│   ├── 02_specifications.md
│   ├── 03_philosophy_history.md
│   ├── 04_feature_list.md
│   ├── 05_feature_details.md
│   └── 06_hands_on_tutorials.md
├── examples/                      # 実装例
│   ├── 01_basic/                  # 基礎例
│   ├── 02_intermediate/           # 中級例
│   └── 03_advanced/               # 上級例
├── tutorials/                     # ハンズオン教材
│   ├── beginner/
│   ├── intermediate/
│   └── advanced/
├── components/                    # 再利用可能コンポーネント
├── utils/                         # ユーティリティ
└── assets/                        # アセット（画像、シェーダーなど）

```

## 🛠️ 主要な技術スタック

- **Expo GL**: OpenGL ESレンダリング
- **React Native**: モバイルアプリフレームワーク
- **TypeScript**: 型安全性
- **RxJS**: リアクティブプログラミング
- **Three.js**: 3Dグラフィックスライブラリ（オプション）

## 📚 参考リソース

### 公式ドキュメント
- [Expo GL Documentation](https://docs.expo.dev/versions/latest/sdk/gl-view/)
- [WebGL 2.0 Specification](https://www.khronos.org/registry/webgl/specs/latest/2.0/)
- [OpenGL ES Documentation](https://www.khronos.org/opengles/)

### コミュニティ
- [Expo Forums](https://forums.expo.dev/)
- [GitHub Issues](https://github.com/expo/expo/issues)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/expo-gl)

## 🤝 コントリビューション

このカリキュラムは継続的に改善されています。フィードバック、バグ報告、改善提案を歓迎します。

## 📝 ライセンス

MIT License

## 🔄 更新履歴

- 2025-01-21: 初版リリース
  - 完全なカリキュラム構成
  - 基礎から上級までのハンズオン教材
  - 実務を意識した実装例

---

**次のステップ**: [技術的原理とアーキテクチャ](./docs/01_technical_principles.md)から学習を始めましょう！
