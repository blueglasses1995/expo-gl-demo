/**
 * Example 1: Color Clear
 *
 * 最もシンプルなExpo GLの例
 * 画面を単色でクリアし、色を時間とともに変化させます
 *
 * 学習内容:
 * - GLViewの基本的な使い方
 * - clearColor()とclear()の使用
 * - アニメーションループの実装
 * - endFrameEXP()の重要性
 */

import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';

export default function ColorClearExample() {
  const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
    // ビューポート設定
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

    let hue = 0;

    const render = () => {
      // HSVからRGBへ変換（色相環を回転）
      const rgb = hsvToRgb(hue, 1, 1);

      // クリアカラー設定
      gl.clearColor(rgb[0], rgb[1], rgb[2], 1.0);

      // 画面をクリア
      gl.clear(gl.COLOR_BUFFER_BIT);

      // フレーム終了（重要！）
      gl.endFrameEXP();

      // 色相を更新
      hue = (hue + 1) % 360;

      // 次フレーム予約
      requestAnimationFrame(render);
    };

    render();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Example 1: Color Clear</Text>
      <GLView
        style={styles.glView}
        onContextCreate={handleContextCreate}
      />
    </View>
  );
}

/**
 * HSVからRGBへの変換
 * @param h 色相 (0-360)
 * @param s 彩度 (0-1)
 * @param v 明度 (0-1)
 * @returns RGB値の配列 [r, g, b] (各0-1)
 */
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    padding: 16,
    textAlign: 'center',
  },
  glView: {
    flex: 1,
  },
});
