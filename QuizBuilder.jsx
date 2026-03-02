import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native'

export default function QuizBuilder({ onSave, onCancel, initialQuiz = null }) {
  const MIN_CHOICES = 2
  const MAX_CHOICES = 5

  const emptyQuestion = () => ({ prompt: '', choices: ['', '', ''] })

  const [title, setTitle] = useState(() => initialQuiz?.title || '')
  const [questions, setQuestions] = useState(() =>
    initialQuiz?.questions && initialQuiz.questions.length > 0
      ? initialQuiz.questions.map((q) => ({
          prompt: q.prompt || '',
          choices:
            q.choices && q.choices.length > 0 ? q.choices : ['', '', ''],
        }))
      : [emptyQuestion()],
  )

  const updateQuestionField = (idx, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, [field]: value } : q)),
    )
  }

  const updateChoice = (qIdx, cIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q
        const choices = q.choices.slice()
        choices[cIdx] = value
        return { ...q, choices }
      }),
    )
  }

  const addChoice = (qIdx) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q
        if (q.choices.length >= MAX_CHOICES) return q
        return { ...q, choices: [...q.choices, ''] }
      }),
    )
  }

  const removeChoice = (qIdx, cIdx) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q
        if (q.choices.length <= MIN_CHOICES) return q
        const next = q.choices.filter((_, idx) => idx !== cIdx)
        return { ...q, choices: next }
      }),
    )
  }

  const addQuestion = () => setQuestions((prev) => [...prev, emptyQuestion()])

  const removeQuestion = (idx) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx))
  }

  const isValid = () => {
    if (!title.trim()) return false
    if (questions.length === 0) return false
    return questions.every(
      (q) =>
        q.prompt.trim() &&
        q.choices.length >= MIN_CHOICES &&
        q.choices.length <= MAX_CHOICES &&
        q.choices.every((c) => c.trim()),
    )
  }

  const handleSubmit = () => {
    if (!isValid()) return
    const cleaned = {
      title: title.trim(),
      questions: questions.map((q) => ({
        prompt: q.prompt.trim(),
        choices: q.choices.map((c) => c.trim()),
      })),
    }
    onSave(cleaned)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {initialQuiz ? 'Edit Quiz' : 'Create a Quiz'}
      </Text>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.field}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            placeholder="e.g., Icebreaker Questions"
            placeholderTextColor="#6b7280"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {questions.map((q, qIdx) => {
          const choicesCount = q.choices.length
          return (
            <View key={qIdx} style={styles.questionCard}>
              <View style={styles.questionHeaderRow}>
                <Text style={styles.questionTitle}>
                  Question {qIdx + 1}
                </Text>
                <TouchableOpacity
                  disabled={questions.length === 1}
                  onPress={() => removeQuestion(qIdx)}
                  style={[
                    styles.smallButton,
                    styles.dangerOutlineButton,
                    questions.length === 1 && styles.smallButtonDisabled,
                  ]}
                >
                  <Text style={styles.dangerOutlineButtonText}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Prompt</Text>
                <TextInput
                  placeholder="Enter the question"
                  placeholderTextColor="#6b7280"
                  style={styles.input}
                  value={q.prompt}
                  onChangeText={(text) =>
                    updateQuestionField(qIdx, 'prompt', text)
                  }
                />
              </View>

              <View style={styles.choicesContainer}>
                {q.choices.map((choice, cIdx) => {
                  const canRemove = choicesCount > MIN_CHOICES
                  return (
                    <View key={cIdx} style={styles.choiceRow}>
                      <Text style={styles.choiceLabel}>
                        Choice {cIdx + 1}
                      </Text>
                      <TextInput
                        style={styles.choiceInput}
                        value={choice}
                        onChangeText={(text) =>
                          updateChoice(qIdx, cIdx, text)
                        }
                        placeholderTextColor="#6b7280"
                      />
                      <TouchableOpacity
                        disabled={!canRemove}
                        onPress={() => removeChoice(qIdx, cIdx)}
                        style={[
                          styles.smallButton,
                          styles.secondaryOutlineButton,
                          !canRemove && styles.smallButtonDisabled,
                        ]}
                      >
                        <Text style={styles.secondaryOutlineButtonText}>
                          Remove
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )
                })}
              </View>

              <View style={styles.questionFooterRow}>
                <TouchableOpacity
                  disabled={choicesCount >= MAX_CHOICES}
                  onPress={() => addChoice(qIdx)}
                  style={[
                    styles.smallButton,
                    styles.primaryOutlineButton,
                    choicesCount >= MAX_CHOICES && styles.smallButtonDisabled,
                  ]}
                >
                  <Text style={styles.primaryOutlineButtonText}>
                    + Add Choice
                  </Text>
                </TouchableOpacity>
                <Text style={styles.choiceCountText}>
                  {choicesCount}/{MAX_CHOICES} choices
                </Text>
              </View>
            </View>
          )
        })}

        <View style={styles.footerRow}>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={addQuestion}
          >
            <Text style={styles.secondaryButtonText}>+ Add Question</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.primaryButton,
              !isValid() && styles.buttonDisabled,
            ]}
            disabled={!isValid()}
            onPress={handleSubmit}
          >
            <Text style={styles.primaryButtonText}>Save Quiz</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={onCancel}
          >
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#020617',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    padding: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 8,
  },
  content: {
    paddingBottom: 16,
    gap: 12,
  },
  field: {
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 15,
    color: '#e5e7eb',
    backgroundColor: '#020617',
  },
  questionCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#374151',
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#020617',
  },
  questionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  questionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  choicesContainer: {
    marginTop: 4,
    gap: 6,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  choiceLabel: {
    fontSize: 13,
    color: '#9ca3af',
  },
  choiceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    color: '#e5e7eb',
    backgroundColor: '#020617',
  },
  questionFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  choiceCountText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#9ca3af',
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    flex: 1,
  },
  secondaryButton: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    flex: 1,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#e5e7eb',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  smallButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButtonDisabled: {
    opacity: 0.4,
  },
  primaryOutlineButton: {
    borderWidth: 1,
    borderColor: '#2563eb',
    backgroundColor: 'transparent',
  },
  primaryOutlineButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#bfdbfe',
  },
  secondaryOutlineButton: {
    borderWidth: 1,
    borderColor: '#4b5563',
    backgroundColor: 'transparent',
  },
  secondaryOutlineButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#e5e7eb',
  },
  dangerOutlineButton: {
    borderWidth: 1,
    borderColor: '#f97373',
    backgroundColor: 'transparent',
  },
  dangerOutlineButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fecaca',
  },
})
