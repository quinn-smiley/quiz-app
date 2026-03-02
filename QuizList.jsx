import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native'

export default function QuizList({ quizzes, onTakeQuiz, onEditQuiz, onDeleteQuiz }) {
  const [openMenuId, setOpenMenuId] = useState(null)

  const toggleMenu = (id) => {
    setOpenMenuId((prev) => (prev === id ? null : id))
  }

  const handleEdit = (id) => {
    setOpenMenuId(null)
    if (onEditQuiz) {
      onEditQuiz(id)
    }
  }

  const handleDelete = (id, title) => {
    setOpenMenuId(null)

    if (!onDeleteQuiz) return

    Alert.alert(
      'Delete quiz',
      `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteQuiz(id),
        },
      ]
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Available Quizzes</Text>
        <Text style={styles.muted}>
          {quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''}
        </Text>
      </View>

      {quizzes.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No quizzes yet. Create one!</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {quizzes.map((q) => (
            <View key={q.id} style={styles.card}>
              <View style={styles.menuContainer}>
                <TouchableOpacity
                  onPress={() => toggleMenu(q.id)}
                  style={styles.menuButton}
                  activeOpacity={0.8}
                >
                  <Text style={styles.menuButtonText}>⋯</Text>
                </TouchableOpacity>

                {openMenuId === q.id && (
                  <View style={styles.menu}>
                    {onEditQuiz && (
                      <TouchableOpacity
                        onPress={() => handleEdit(q.id)}
                        style={styles.menuItem}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.menuItemText}>Edit</Text>
                      </TouchableOpacity>
                    )}
                    {onDeleteQuiz && (
                      <TouchableOpacity
                        onPress={() => handleDelete(q.id, q.title)}
                        style={[styles.menuItem, styles.menuItemDanger]}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.menuItemDangerText}>Delete</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              <View style={styles.thumbnailWrapper}>
                {q.thumbnail ? (
                  <Image
                    source={{ uri: q.thumbnail }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.mutedSmall}>No image</Text>
                )}
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {q.title}
                </Text>
                <Text style={styles.cardMeta}>
                  {q.questions.length} question{q.questions.length !== 1 ? 's' : ''}
                </Text>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => onTakeQuiz(q.id)}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.primaryButtonText}>Take Quiz</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e5e7eb',
  },
  muted: {
    fontSize: 14,
    color: '#9ca3af',
  },
  mutedSmall: {
    fontSize: 13,
    color: '#9ca3af',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
  },
  grid: {
    paddingBottom: 24,
    gap: 16,
  },
  card: {
    borderRadius: 12,
    backgroundColor: '#020617',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  menuContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
  },
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  menuButtonText: {
    fontSize: 18,
    color: '#e5e7eb',
  },
  menu: {
    marginTop: 6,
    borderRadius: 8,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1f2937',
    overflow: 'hidden',
    minWidth: 140,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  menuItemText: {
    fontSize: 14,
    color: '#e5e7eb',
  },
  menuItemDanger: {
    borderTopWidth: 1,
    borderTopColor: '#1f2937',
  },
  menuItemDangerText: {
    fontSize: 14,
    color: '#f97373',
  },
  thumbnailWrapper: {
    width: '100%',
    height: 160,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: '#2563eb',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e5e7eb',
  },
})