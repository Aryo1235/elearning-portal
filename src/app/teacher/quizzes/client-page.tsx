'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Plus, Trash2, Eye, Calendar, CheckCircle, Clock, FileQuestion, HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

interface Quiz {
  id: string
  title: string
  description: string | null
  subject: {
    name: string
  }
  class: {
    name: string
    gradeLevel: number
  }
  timeLimit: number
  maxScore: number
  passingScore: number
  isActive: boolean
  _count: {
    submissions: number
    questions: number
  }
}

interface TeacherQuizzesClientProps {
  user: any
}

export default function TeacherQuizzesClient({ user }: TeacherQuizzesClientProps) {
  const { dict } = useLanguage()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  
  // Data for dropdowns
  const [subjects, setSubjects] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])

  // Create Quiz Form Data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    classId: '',
    timeLimit: 30,
    maxScore: 100,
    passingScore: 60,
  })

  // Simple Question Builder State (simplified for MVP)
  // In a full version, this would be more complex
  const [questions, setQuestions] = useState<any[]>([])
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    correctAnswer: 0,
    options: ['', '', '', '']
  })

  useEffect(() => {
    fetchQuizzes()
    fetchDropdownData()
  }, [])

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('/api/quizzes')
      if (response.ok) {
        const data = await response.json()
        setQuizzes(data)
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDropdownData = async () => {
    try {
      const response = await fetch('/api/teacher/data')
      if (response.ok) {
        const data = await response.json()
        setSubjects(data.subjects)
        setClasses(data.classes)
        
        if (data.subjects.length > 0) {
          setFormData(prev => ({ ...prev, subjectId: data.subjects[0].id }))
        }
        if (data.classes.length > 0) {
          setFormData(prev => ({ ...prev, classId: data.classes[0].id }))
        }
      }
    } catch (error) {
      console.error('Error fetching dropdown data:', error)
    }
  }

  const handleAddQuestion = () => {
    if (!newQuestion.text) return
    
    // Format question for API
    const formattedQuestion = {
      questionText: newQuestion.text,
      questionType: 'MULTIPLE_CHOICE',
      score: 10, // Default score
      answers: newQuestion.options.map((opt, idx) => ({
        answerText: opt,
        isCorrect: idx === newQuestion.correctAnswer
      }))
    }

    setQuestions([...questions, formattedQuestion])
    setNewQuestion({
      text: '',
      correctAnswer: 0,
      options: ['', '', '', '']
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const payload = {
        ...formData,
        questions: questions
      }

      const response = await fetch('/api/quizzes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        fetchQuizzes()
        setShowCreateModal(false)
        resetForm()
      } else {
        alert('Failed to create quiz')
      }
    } catch (error) {
      console.error('Error creating quiz:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      subjectId: subjects.length > 0 ? subjects[0].id : '',
      classId: classes.length > 0 ? classes[0].id : '',
      timeLimit: 30,
      maxScore: 100,
      passingScore: 60,
    })
    setQuestions([])
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <Navigation userRole="TEACHER" />
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <Navigation userRole="TEACHER" />
      
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Quizzes
            </h1>
            <p className="text-gray-600 text-lg">
              Manage quizzes and assess student progress
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create Quiz</span>
          </Button>
        </div>

        {quizzes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <HelpCircle className="w-12 h-12 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              No Quizzes Yet
            </h2>
            <p className="text-gray-600 mb-6">
              Create your first quiz to test student knowledge
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Quiz
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    quiz.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {quiz.isActive ? 'Active' : 'Draft'}
                  </span>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="ghost" className="text-blue-600">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-2 truncate">
                  {quiz.title}
                </h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4 mr-2 text-blue-500" />
                    <span>{quiz.subject.name} - {quiz.class.name}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2 text-orange-500" />
                    <span>{quiz.timeLimit} mins</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <FileQuestion className="w-4 h-4 mr-2 text-purple-500" />
                    <span>{quiz._count.questions} questions</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-sm">
                  <span className="text-gray-500">Max Score: {quiz.maxScore}</span>
                  <span className="text-gray-500">{quiz._count.submissions} submissions</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Create Quiz
                </h2>
                <Button
                  onClick={() => setShowCreateModal(false)}
                  variant="ghost"
                  className="text-gray-500"
                >
                  ✕
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                      placeholder="e.g., Chapter 1 Quiz"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                      <select
                        value={formData.subjectId}
                        onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white"
                      >
                        <option value="" disabled>Select Subject</option>
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
                      <select
                        value={formData.classId}
                        onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white"
                      >
                        <option value="" disabled>Select Class</option>
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time (mins)</label>
                      <input
                        type="number"
                        value={formData.timeLimit}
                        onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Score</label>
                      <input
                        type="number"
                        value={formData.maxScore}
                        onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Passing Score</label>
                      <input
                        type="number"
                        value={formData.passingScore}
                        onChange={(e) => setFormData({ ...formData, passingScore: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Questions ({questions.length})</h3>
                  
                  {/* Add Question Form */}
                  <div className="bg-gray-50 p-4 rounded-xl mb-4">
                    <input
                      type="text"
                      placeholder="Question Text"
                      value={newQuestion.text}
                      onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl mb-4"
                    />
                    
                    <div className="space-y-2 mb-4">
                      {newQuestion.options.map((opt, idx) => (
                        <div key={idx} className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={newQuestion.correctAnswer === idx}
                            onChange={() => setNewQuestion({ ...newQuestion, correctAnswer: idx })}
                          />
                          <input
                            type="text"
                            placeholder={`Option ${idx + 1}`}
                            value={opt}
                            onChange={(e) => {
                              const newOptions = [...newQuestion.options]
                              newOptions[idx] = e.target.value
                              setNewQuestion({ ...newQuestion, options: newOptions })
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                      ))}
                    </div>

                    <Button
                      type="button"
                      onClick={handleAddQuestion}
                      disabled={!newQuestion.text || newQuestion.options.some(o => !o)}
                      className="w-full bg-white border border-blue-500 text-blue-500 hover:bg-blue-50"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Question
                    </Button>
                  </div>

                  {/* Questions List Preview */}
                  {questions.length > 0 && (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {questions.map((q, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center text-sm">
                          <span className="truncate flex-1 font-medium">{idx + 1}. {q.questionText}</span>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-red-500 h-8 w-8 p-0"
                            onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 text-lg" disabled={questions.length === 0}>
                  Create Quiz
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
