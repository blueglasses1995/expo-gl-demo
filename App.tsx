/**
 * Expo GL Demo Application
 *
 * Expo GLの包括的な学習カリキュラムのデモアプリケーション
 * 様々な例を選択して実行できます
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';

// 例のインポート
import ColorClearExample from './examples/01_basic/ColorClearExample';
import TriangleExample from './examples/01_basic/TriangleExample';

interface Example {
  id: string;
  name: string;
  category: string;
  difficulty: string;
  component: React.ComponentType;
}

const examples: Example[] = [
  {
    id: '1',
    name: 'Color Clear',
    category: '基礎',
    difficulty: '⭐',
    component: ColorClearExample,
  },
  {
    id: '2',
    name: 'Colored Triangle',
    category: '基礎',
    difficulty: '⭐⭐',
    component: TriangleExample,
  },
  // 追加の例はここに追加してください
];

export default function App() {
  const [selectedExample, setSelectedExample] = useState<Example | null>(null);

  if (selectedExample) {
    const Component = selectedExample.component;
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedExample(null)}
          >
            <Text style={styles.backButtonText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{selectedExample.name}</Text>
          <Text style={styles.headerSubtitle}>
            {selectedExample.category} | {selectedExample.difficulty}
          </Text>
        </View>
        <Component />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.headerContainer}>
        <Text style={styles.title}>Expo GL Demo</Text>
        <Text style={styles.subtitle}>
          包括的な学習カリキュラムとハンズオン教材
        </Text>
      </View>

      <FlatList
        data={examples}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.exampleItem}
            onPress={() => setSelectedExample(item)}
            activeOpacity={0.7}
          >
            <View style={styles.exampleContent}>
              <Text style={styles.exampleName}>{item.name}</Text>
              <View style={styles.exampleMeta}>
                <Text style={styles.exampleCategory}>{item.category}</Text>
                <Text style={styles.exampleDifficulty}>{item.difficulty}</Text>
              </View>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          カリキュラムドキュメント: ./docs/
        </Text>
        <Text style={styles.footerText}>
          例のソースコード: ./examples/
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  headerContainer: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
  },
  listContent: {
    padding: 16,
  },
  exampleItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#333',
  },
  exampleContent: {
    flex: 1,
  },
  exampleName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  exampleMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  exampleCategory: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  exampleDifficulty: {
    fontSize: 14,
    color: '#FFC107',
  },
  arrow: {
    fontSize: 24,
    color: '#666',
    marginLeft: 12,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  header: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
  },
});
