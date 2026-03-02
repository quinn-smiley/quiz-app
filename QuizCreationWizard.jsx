import React, { useState, useRef } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  Alert,
} from 'react-native'
import QuizBuilder from './QuizBuilder'

export default function QuizCreationWizard({
  onCancel,
  onSubmit,
  initialDraft = null,
  isEditing = false,
}) {
  const [draftQuiz, setDraftQuiz] = useState(() => initialDraft ?? null)
  const [thumbnail, setThumbnail] = useState(() => initialDraft?.thumbnail ?? null)
  const [results, setResults] = useState(() => initialDraft?.results ?? [])
  const [step, setStep] = useState(() => {
    if (initialDraft) return 'build'
    return 'build'
  }) // build -> results -> thumbnail -> review

  const handleBuilderSave = (quizFromBuilder) => {
    setDraftQuiz(quizFromBuilder)
    setStep('results')
  }

  const goToThumbnail = () => {
    if (!draftQuiz) return
    setStep('thumbnail')
  }

  const goToReview = () => {
    if (!draftQuiz) return
    setStep('review')
  }

  const handlePost = () => {
    if (!draftQuiz) return

    const finalQuiz = {
      title: draftQuiz.title || '',
      questions: draftQuiz.questions || [],
      thumbnail: thumbnail || null,
      results: results || [],
    }

    onSubmit(finalQuiz)
  }

  const label =
    step === 'build'
      ? isEditing
        ? 'Edit Quiz'
        : 'Build Quiz'
      : step === 'results'
      ? 'Configure Results'
      : step === 'thumbnail'
      ? 'Add Thumbnail (Optional)'
      : isEditing
      ? 'Review & Save Changes'
      : 'Review & Publish'

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{label}</Text>
        <Text style={styles.headerSubtitle}>Step: {step}</Text>
      </View>

      {step === 'build' && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          <Text style={styles.mutedText}>
            {isEditing
              ? 'Edit your quiz questions and choices.'
              : 'Build your quiz. Next, configure results based on answers.'}
          </Text>
          <View style={styles.builderWrapper}>
            <QuizBuilder
              onCancel={onCancel}
              onSave={handleBuilderSave}
              initialQuiz={initialDraft}
            />
          </View>
        </ScrollView>
      )}

      {step === 'results' && draftQuiz && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          <ResultsStep
            quiz={draftQuiz}
            results={results}
            onChange={setResults}
            onBack={() => setStep('build')}
            onNext={goToThumbnail}
            onCancel={onCancel}
          />
        </ScrollView>
      )}

      {step === 'thumbnail' && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          <ThumbnailStep
            thumbnail={thumbnail}
            onChange={setThumbnail}
            onBack={() => setStep('results')}
            onNext={goToReview}
            onCancel={onCancel}
            isEditing={isEditing}
          />
        </ScrollView>
      )}

      {step === 'review' && draftQuiz && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          <ReviewStep
            quiz={{ ...draftQuiz, thumbnail: thumbnail || null, results: results || [] }}
            onBack={() => setStep('thumbnail')}
            onPost={handlePost}
            onCancel={onCancel}
            isEditing={isEditing}
          />
        </ScrollView>
      )}
    </View>
  )
}

function ThumbnailStep({ thumbnail, onChange, onBack, onNext, onCancel, isEditing }) {
  const handlePickImage = () => {
    Alert.alert(
      'Image picker not wired up',
      'Hook this button up to a native image picker (e.g., expo-image-picker) and pass the selected image URI to onChange.',
    )
  }

  return (
    <View style={styles.stepBlock}>
      <Text style={styles.stepTitle}>Thumbnail</Text>
      <Text style={styles.mutedText}>
        Upload an optional thumbnail to display on the list page.
      </Text>

      <TouchableOpacity
        style={styles.outlineButton}
        onPress={handlePickImage}
        activeOpacity={0.85}
      >
        <Text style={styles.outlineButtonText}>Choose Image</Text>
      </TouchableOpacity>

      {thumbnail && (
        <View style={styles.thumbnailPreviewCard}>
          <View style={styles.thumbnailPreviewImageWrapper}>
            <Image
              source={{ uri: thumbnail }}
              style={styles.thumbnailPreviewImage}
              resizeMode="cover"
            />
          </View>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, styles.thumbnailRemoveButton]}
            onPress={() => onChange(null)}
          >
            <Text style={styles.secondaryButtonText}>Remove</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.stepButtonsRow}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onBack}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={onNext}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>
            {isEditing ? 'Continue to Review' : 'Continue to Review'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onCancel}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function ResultsStep({ quiz, results, onChange, onBack, onNext, onCancel }) {
  const idCounterRef = useRef(0)

  const normalizeResult = (result) => {
    if (result.scoring !== undefined) return result
    if (result.conditionSets) return { ...result, scoring: {} }
    if (result.conditions) return { ...result, scoring: {} }
    return { ...result, scoring: {} }
  }

  const normalizedResults = results.map(normalizeResult)

  const addResult = () => {
    idCounterRef.current += 1
    const newResult = {
      id: `result-${idCounterRef.current}-${normalizedResults.length}`,
      title: '',
      description: '',
      scoring: {},
    }
    onChange([...normalizedResults, newResult])
  }

  const removeResult = (resultId) => {
    onChange(normalizedResults.filter((r) => r.id !== resultId))
  }

  const updateResult = (resultId, field, value) => {
    onChange(
      normalizedResults.map((r) =>
        r.id === resultId ? { ...r, [field]: value } : r,
      ),
    )
  }

  const intensityToScore = {
    low: 2,
    medium: 5,
    high: 8,
  }

  const scoreToIntensity = (score) => {
    if (score >= 7) return 'high'
    if (score >= 4) return 'medium'
    if (score >= 1) return 'low'
    return null
  }

  const updateContribution = (resultId, qIdx, cIdx, contributes, intensity) => {
    onChange(
      normalizedResults.map((r) => {
        if (r.id !== resultId) return r
        const scoring = { ...(r.scoring || {}) }
        const key = `q${qIdx}c${cIdx}`

        if (contributes && intensity) {
          scoring[key] = intensityToScore[intensity]
        } else {
          delete scoring[key]
        }

        return { ...r, scoring }
      }),
    )
  }

  const getScore = (result, qIdx, cIdx) => {
    const key = `q${qIdx}c${cIdx}`
    return result.scoring?.[key] || 0
  }

  const getContribution = (result, qIdx, cIdx) => {
    const score = getScore(result, qIdx, cIdx)
    const contributes = score > 0
    const intensity = scoreToIntensity(score)
    return { contributes, intensity: intensity || 'low' }
  }

  const cycleContribution = (resultId, qIdx, cIdx, contributes, intensity) => {
    if (!contributes) {
      updateContribution(resultId, qIdx, cIdx, true, 'low')
    } else if (intensity === 'low') {
      updateContribution(resultId, qIdx, cIdx, true, 'medium')
    } else if (intensity === 'medium') {
      updateContribution(resultId, qIdx, cIdx, true, 'high')
    } else {
      updateContribution(resultId, qIdx, cIdx, false, null)
    }
  }

  return (
    <View style={styles.stepBlock}>
      <Text style={styles.stepTitle}>Configure Results</Text>
      <Text style={styles.mutedText}>
        Tap answer choices to cycle through contribution levels (none → low →
        medium → high). The result with the highest total contribution will be
        shown.
      </Text>

      {results.length === 0 && (
        <View style={styles.infoCard}>
          <Text style={styles.infoCardText}>
            No results configured. Add at least one result to show personalized
            outcomes.
          </Text>
        </View>
      )}

      {normalizedResults.map((result, rIdx) => (
        <View key={result.id} style={styles.resultBlock}>
          <Text style={styles.resultLegend}>Result {rIdx + 1}</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Result Title</Text>
            <TextInput
              placeholder="e.g., Type A Personality"
              placeholderTextColor="#6b7280"
              style={styles.input}
              value={result.title}
              onChangeText={(text) => updateResult(result.id, 'title', text)}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              placeholder="Describe what this result means..."
              placeholderTextColor="#6b7280"
              style={[styles.input, styles.textArea]}
              value={result.description}
              onChangeText={(text) =>
                updateResult(result.id, 'description', text)
              }
              multiline
            />
          </View>

          <View style={styles.resultImageBlock}>
            <Text style={styles.label}>Result Image (Optional)</Text>
            <Text style={styles.mutedTextSmall}>
              Upload an image to display with this result when users get it.
            </Text>

            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() =>
                Alert.alert(
                  'Image picker not wired up',
                  'Hook this button up to a native image picker and save its URI to result.image.',
                )
              }
            >
              <Text style={styles.outlineButtonText}>Choose Image</Text>
            </TouchableOpacity>

            {result.image && (
              <View style={styles.resultImagePreviewWrapper}>
                <Image
                  source={{ uri: result.image }}
                  style={styles.resultImagePreview}
                  resizeMode="cover"
                />
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.secondaryButton,
                    styles.thumbnailRemoveButton,
                  ]}
                  onPress={() => updateResult(result.id, 'image', null)}
                >
                  <Text style={styles.secondaryButtonText}>Remove Image</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Configure Answer Contributions</Text>
            <Text style={styles.mutedTextSmall}>
              For each question, tap a choice to assign contribution strength
              for this result.
            </Text>
          </View>

          {quiz.questions.map((question, qIdx) => (
            <View key={qIdx} style={styles.questionConfigCard}>
              <Text style={styles.questionConfigTitle}>
                Q{qIdx + 1}: {question.prompt}
              </Text>
              {question.choices.map((choice, cIdx) => {
                const { contributes, intensity } = getContribution(
                  result,
                  qIdx,
                  cIdx,
                )
                const label =
                  !contributes || !intensity
                    ? 'None'
                    : intensity.charAt(0).toUpperCase() + intensity.slice(1)
                return (
                  <TouchableOpacity
                    key={cIdx}
                    style={[
                      styles.choiceConfigRow,
                      contributes && styles.choiceConfigRowActive,
                    ]}
                    onPress={() =>
                      cycleContribution(
                        result.id,
                        qIdx,
                        cIdx,
                        contributes,
                        intensity,
                      )
                    }
                    activeOpacity={0.85}
                  >
                    <Text style={styles.choiceConfigText}>{choice}</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{label}</Text>
                    </View>
                  </TouchableOpacity>
                )
              })}
            </View>
          ))}

          <View style={styles.resultFooterRow}>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={() => removeResult(result.id)}
            >
              <Text style={styles.secondaryButtonText}>Remove Result</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <View style={styles.addResultRow}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={addResult}
        >
          <Text style={styles.primaryButtonText}>+ Add Result</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.stepButtonsRow}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onBack}
        >
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={onNext}
        >
          <Text style={styles.primaryButtonText}>Continue to Thumbnail</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onCancel}
        >
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function ReviewStep({ quiz, onBack, onPost, onCancel, isEditing = false }) {
  const hasScoringInfo = (result) =>
    result.scoring !== undefined || result.conditionSets || result.conditions

  const resolveConditionSets = (result) => {
    if (result.conditionSets) return result.conditionSets
    if (result.conditions) return [result.conditions]
    return []
  }

  return (
    <View style={styles.stepBlock}>
      <Text style={styles.stepTitle}>Final Review</Text>

      {quiz.thumbnail ? (
        <View style={styles.reviewThumbnailWrapper}>
          <Image
            source={{ uri: quiz.thumbnail }}
            style={styles.reviewThumbnail}
            resizeMode="cover"
          />
        </View>
      ) : (
        <Text style={styles.mutedText}>No thumbnail added.</Text>
      )}

      <View style={styles.reviewMeta}>
        <Text style={styles.reviewMetaText}>
          <Text style={styles.reviewMetaLabel}>Title: </Text>
          {quiz.title || '(untitled)'}
        </Text>
        <Text style={styles.reviewMetaText}>
          <Text style={styles.reviewMetaLabel}>Questions: </Text>
          {quiz?.questions?.length ?? 0}
        </Text>
        <Text style={styles.reviewMetaText}>
          <Text style={styles.reviewMetaLabel}>Results: </Text>
          {quiz?.results?.length ?? 0}
        </Text>
      </View>

      <View style={styles.reviewQuestionsBlock}>
        {quiz.questions?.map((q, idx) => (
          <View key={idx} style={styles.reviewQuestionRow}>
            <Text style={styles.reviewQuestionPrompt}>
              <Text style={styles.reviewQuestionLabel}>
                Q{idx + 1}:{' '}
              </Text>
              {q.prompt || '(no prompt)'}
            </Text>
            <View style={styles.reviewChoicesList}>
              {q.choices?.map((c, i) => (
                <Text key={i} style={styles.reviewChoiceText}>
                  • {c}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>

      {quiz.results && quiz.results.length > 0 && (
        <View style={styles.reviewResultsBlock}>
          <Text style={styles.stepSubtitle}>Results</Text>
          {quiz.results.map((result, idx) => (
            <View key={result.id || idx} style={styles.reviewResultCard}>
              <Text style={styles.reviewResultTitle}>
                {result.title || `Result ${idx + 1}`}
              </Text>
              {result.image && (
                <View style={styles.reviewResultImageWrapper}>
                  <Image
                    source={{ uri: result.image }}
                    style={styles.reviewResultImage}
                    resizeMode="cover"
                  />
                </View>
              )}
              {result.description && (
                <Text style={styles.mutedText}>{result.description}</Text>
              )}

              {hasScoringInfo(result) && (
                <View style={styles.reviewScoringBlock}>
                  {result.scoring !== undefined ? (
                    <>
                      <Text style={styles.reviewScoringTitle}>
                        Scoring System
                      </Text>
                      <Text style={styles.reviewScoringText}>
                        Points are assigned to answer choices. The result with
                        the highest total score wins.
                      </Text>
                      {Object.keys(result.scoring || {}).length === 0 && (
                        <Text style={styles.reviewScoringTextMuted}>
                          No points assigned yet.
                        </Text>
                      )}
                    </>
                  ) : (
                    <>
                      <Text style={styles.reviewScoringTitle}>
                        Condition Sets (Legacy)
                      </Text>
                      {resolveConditionSets(result).map(
                        (conditionSet, setIdx, allSets) => (
                          <View key={setIdx} style={styles.conditionSetBlock}>
                            <Text style={styles.conditionSetLabel}>
                              Set {setIdx + 1}{' '}
                              {allSets.length > 1 ? '(OR)' : ''}
                            </Text>
                            {conditionSet.length > 0 ? (
                              <Text style={styles.conditionSetText}>
                                {conditionSet.map((c, i) => (
                                  <Text key={i}>
                                    Q{c.questionIndex + 1} ={' '}
                                    {
                                      quiz.questions[c.questionIndex]?.choices[
                                        c.choiceIndex
                                      ]
                                    }
                                    {i < conditionSet.length - 1
                                      ? ' AND '
                                      : ''}
                                  </Text>
                                ))}
                              </Text>
                            ) : (
                              <Text style={styles.reviewScoringTextMuted}>
                                No conditions (always matches)
                              </Text>
                            )}
                          </View>
                        ),
                      )}
                    </>
                  )}
                </View>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={styles.stepButtonsRow}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onBack}
        >
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={onPost}
        >
          <Text style={styles.primaryButtonText}>
            {isEditing ? 'Save Changes' : 'Publish Quiz'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onCancel}
        >
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e5e7eb',
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#9ca3af',
  },
  stepContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  mutedText: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 12,
  },
  mutedTextSmall: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  builderWrapper: {
    marginTop: 4,
  },
  stepBlock: {
    gap: 12,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 8,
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
  },
  secondaryButton: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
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
  outlineButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#4b5563',
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  outlineButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#e5e7eb',
  },
  thumbnailPreviewCard: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    padding: 10,
    alignSelf: 'flex-start',
  },
  thumbnailPreviewImageWrapper: {
    width: 240,
    height: 140,
    borderRadius: 10,
    overflow: 'hidden',
  },
  thumbnailPreviewImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailRemoveButton: {
    marginTop: 8,
  },
  stepButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  field: {
    marginBottom: 12,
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  infoCard: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4b5563',
    padding: 10,
    marginBottom: 12,
  },
  infoCardText: {
    fontSize: 13,
    color: '#9ca3af',
  },
  resultBlock: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    padding: 16,
    marginBottom: 16,
  },
  resultLegend: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 8,
  },
  resultImageBlock: {
    marginTop: 8,
    marginBottom: 8,
  },
  resultImagePreviewWrapper: {
    marginTop: 10,
    width: 220,
    height: 165,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  resultImagePreview: {
    width: '100%',
    height: '100%',
  },
  questionConfigCard: {
    marginTop: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1f2937',
    padding: 12,
  },
  questionConfigTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 8,
  },
  choiceConfigRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    marginBottom: 6,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  choiceConfigRowActive: {
    backgroundColor: '#1d4ed8',
    borderColor: '#1d4ed8',
  },
  choiceConfigText: {
    fontSize: 14,
    color: '#e5e7eb',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#0f172a',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  resultFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  addResultRow: {
    marginTop: 4,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  reviewThumbnailWrapper: {
    width: 320,
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1f2937',
    marginBottom: 12,
  },
  reviewThumbnail: {
    width: '100%',
    height: '100%',
  },
  reviewMeta: {
    marginBottom: 12,
  },
  reviewMetaText: {
    fontSize: 14,
    color: '#e5e7eb',
    marginBottom: 2,
  },
  reviewMetaLabel: {
    fontWeight: '600',
    color: '#9ca3af',
  },
  reviewQuestionsBlock: {
    marginTop: 8,
  },
  reviewQuestionRow: {
    marginBottom: 8,
  },
  reviewQuestionPrompt: {
    fontSize: 14,
    color: '#e5e7eb',
  },
  reviewQuestionLabel: {
    fontWeight: '600',
  },
  reviewChoicesList: {
    marginTop: 2,
    marginLeft: 12,
  },
  reviewChoiceText: {
    fontSize: 13,
    color: '#e5e7eb',
  },
  reviewResultsBlock: {
    marginTop: 16,
  },
  reviewResultCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    backgroundColor: '#020617',
    padding: 12,
    marginBottom: 12,
  },
  reviewResultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 6,
  },
  reviewResultImageWrapper: {
    width: 200,
    height: 150,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1f2937',
    marginVertical: 8,
  },
  reviewResultImage: {
    width: '100%',
    height: '100%',
  },
  reviewScoringBlock: {
    marginTop: 8,
  },
  reviewScoringTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  reviewScoringText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  reviewScoringTextMuted: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic',
    marginTop: 4,
  },
  conditionSetBlock: {
    marginTop: 4,
    marginLeft: 4,
  },
  conditionSetLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9ca3af',
    marginBottom: 2,
  },
  conditionSetText: {
    fontSize: 12,
    color: '#9ca3af',
  },
})