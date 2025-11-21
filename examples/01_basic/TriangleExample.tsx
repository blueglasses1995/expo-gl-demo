/**
 * Example 2: Colored Triangle
 *
 * シェーダーとバッファを使った基本的な描画
 * カラフルな三角形を描画します
 *
 * 学習内容:
 * - 頂点シェーダーとフラグメントシェーダーの作成
 * - シェーダーのコンパイルとリンク
 * - 頂点バッファの作成と設定
 * - 頂点属性の設定
 * - drawArrays()での描画
 */

import React from 'react';
import { StyleSheet, View, Text, Alert } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';

// 頂点シェーダー
const vertexShaderSource = `#version 300 es
in vec2 aPosition;
in vec3 aColor;

out vec3 vColor;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
  vColor = aColor;
}
`;

// フラグメントシェーダー
const fragmentShaderSource = `#version 300 es
precision highp float;

in vec3 vColor;
out vec4 fragColor;

void main() {
  fragColor = vec4(vColor, 1.0);
}
`;

export default function TriangleExample() {
  const handleContextCreate = (gl: ExpoWebGLRenderingContext) => {
    try {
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
      // x, y, r, g, b
      const vertices = new Float32Array([
         0.0,  0.5,   1.0,  0.0,  0.0,  // 頂点1 (上, 赤)
        -0.5, -0.5,   0.0,  1.0,  0.0,  // 頂点2 (左下, 緑)
         0.5, -0.5,   0.0,  0.0,  1.0,  // 頂点3 (右下, 青)
      ]);

      // バッファ作成
      const buffer = gl.createBuffer();
      if (!buffer) {
        throw new Error('Failed to create buffer');
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

      // 属性ロケーション取得
      const aPosition = gl.getAttribLocation(program, 'aPosition');
      const aColor = gl.getAttribLocation(program, 'aColor');

      // ストライド（1頂点のバイト数）
      const stride = 5 * Float32Array.BYTES_PER_ELEMENT;

      // 位置属性設定
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(aPosition);

      // 色属性設定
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
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Example 2: Colored Triangle</Text>
      <GLView
        style={styles.glView}
        onContextCreate={handleContextCreate}
      />
    </View>
  );
}

/**
 * シェーダーを作成・コンパイルする
 */
function createShader(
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

/**
 * シェーダープログラムを作成・リンクする
 */
function createProgram(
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
