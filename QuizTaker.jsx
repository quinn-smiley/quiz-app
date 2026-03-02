
import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native'

export default function QuizTaker({ quiz, onBack }) {
  const [answers, setAnswers] = useState(Array(quiz.questions.length).fill(null))
  const [submitted, setSubmitted] = useState(false)

  const setAnswer = (qIdx, cIdx) => {
    setAnswers((prev) => prev.map((a, i) => (i === qIdx ? cIdx : a)))
  }

  const calculateResult = () => {
    if (!quiz.results || quiz.results.length === 0) {
      return null
    }

    const resultScores = quiz.results.map((result) => {
      if (result.scoring !== undefined) {
        let totalScore = 0
        answers.forEach((choiceIndex, questionIndex) => {
          if (choiceIndex !== null) {
            const key = `q${questionIndex}c${choiceIndex}`
            totalScore += result.scoring?.[key] || 0
          }
        })
        return { result, score: totalScore }
      }

      let conditionSets = result.conditionSets
      if (!conditionSets && result.conditions) {
        conditionSets = [result.conditions]
      }

      if (!conditionSets || conditionSets.length === 0) {
        return { result, score: 0 }
      }

      const anySetMatches = conditionSets.some((conditionSet) =>
        conditionSet.every((condition) => {
          const userAnswer = answers[condition.questionIndex]
          return userAnswer === condition.choiceIndex
        }),
      )

      return { result, score: anySetMatches ? 1000 : 0 }
    })

    const sorted = resultScores.sort((a, b) => b.score - a.score)
    const winner = sorted[0]

    return winner && winner.score > 0 ? winner.result : null
  }

  const handleSubmit = () => setSubmitted(true)

  const matchedResult = submitted ? calculateResult() : null

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{quiz.title}</Text>

      {!submitted ? (
        <ScrollView contentContainerStyle={styles.content}>
          {quiz.questions.map((q, qIdx) => (
            <View key={qIdx} style={styles.questionCard}>
              <Text style={styles.questionPrompt}>
                <Text style={styles.questionPromptLabel}>Q{qIdx + 1}:</Text>{' '}
                <Text style={styles.questionPromptText}>{q.prompt}</Text>
              </Text>

              <View style={styles.choiceList}>
                {q.choices.map((choice, cIdx) => {
                  const selected = answers[qIdx] === cIdx
                  return (
                    <TouchableOpacity
                      key={cIdx}
                      style={[styles.choiceRow, selected && styles.choiceRowSelected]}
                      onPress={() => setAnswer(qIdx, cIdx)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          styles.radioOuter,
                          selected && styles.radioOuterSelected,
                        ]}
                      >
                        {selected && <View style={styles.radioInner} />}
                      </View>
                      <Text style={styles.choiceText}>{choice}</Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
            </View>
          ))}

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={onBack}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryButtonText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.primaryButton,
                answers.includes(null) && styles.buttonDisabled,
              ]}
              disabled={answers.includes(null)}
              onPress={handleSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.sectionHeading}>Your Results</Text>

          {matchedResult ? (
            <View style={styles.resultCard}>
              {matchedResult.image && (
                <View style={styles.resultImageWrapper}>
                  <Image
                    source={{ uri: matchedResult.image }}
                    style={styles.resultImage}
                    resizeMode="cover"
                  />
                </View>
              )}
              <View style={styles.resultBody}>
                <Text style={styles.resultTitle}>
                  {matchedResult.title || 'Your Result'}
                </Text>
                {matchedResult.description && (
                  <Text style={styles.resultDescription}>
                    {matchedResult.description}
                  </Text>
                )}
              </View>
            </View>
          ) : quiz.results && quiz.results.length > 0 ? (
            <View style={styles.noMatchCard}>
              <Text style={styles.noMatchText}>
                No specific result matched your answers.
              </Text>
            </View>
          ) : null}

          <View style={styles.doneRow}>
            <TouchableOpacity
              style={[styles.button, styles.primaryButton, styles.doneButton]}
              onPress={onBack}
              activeOpacity={0.9}
            >
              <Text style={styles.primaryButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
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
    backgroundColor: '#020617',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 12,
  },
  content: {
    paddingBottom: 32,
    gap: 16,
  },
  questionCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    padding: 16,
  },
  questionPrompt: {
    marginBottom: 8,
  },
  questionPromptLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#93c5fd',
  },
  questionPromptText: {
    fontSize: 16,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  choiceList: {
    gap: 6,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  choiceRowSelected: {
    backgroundColor: '#1d4ed8',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#4b5563',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioOuterSelected: {
    borderColor: '#bfdbfe',
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#bfdbfe',
  },
  choiceText: {
    fontSize: 15,
    color: '#e5e7eb',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 18,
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
  sectionHeading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  resultCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    padding: 18,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  resultImageWrapper: {
    width: 200,
    height: 150,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  resultImage: {
    width: '100%',
    height: '100%',
  },
  resultBody: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#e5e7eb',
    marginBottom: 8,
  },
  resultDescription: {
    fontSize: 16,
    lineHeight: 22,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  noMatchCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    padding: 16,
  },
  noMatchText: {
    fontSize: 16,
    color: '#9ca3af',
    fontWeight: '500',
  },
  doneRow: {
    marginTop: 32,
    alignItems: 'center',
  },
  doneButton: {
    minWidth: 160,
  },
})
