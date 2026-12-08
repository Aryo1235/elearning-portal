'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { HelpCircle, Clock, CheckCircle, PlayCircle, Trophy, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

interface Quiz {
  id: string
  title: string
  description: string | null
  teacher: {
    name: string
  }
  subject: {
    name: string
  }
  timeLimit: number
  maxScore: number
  questions: {
    id: string
    questionText: string
    score: number
    answers: {
      id: string
      answerText: string
    }[]
  }[]
  submissions: {
    id: string
    score: number
    submittedAt: string
  }[]
}

interface StudentQuizzesClientProps {
  user: any
}

export default function StudentQuizzesClient({ user }: StudentQuizzesClientProps) {
  const { dict } = useLanguage()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  useEffect(() => {
    fetchQuizzes()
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

  const handleStartQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz)
    setCurrentQuestionIndex(0)
    setAnswers({})
  }

  const handleAnswerSelect = (questionId: string, answerId: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerId
    }))
  }

  const handleSubmitQuiz = () => {
    // Here we would send answers to the backend
    // For demo, we'll just close it
    alert('Quiz submitted! (Grading not implemented in demo)')
    setActiveQuiz(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
        <Navigation userRole="STUDENT" />
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <Navigation userRole="STUDENT" />
      
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            My Quizzes
          </h1>
          <p className="text-gray-600 text-lg">
            Challenge yourself and earn points!
          </p>
        </div>

        {quizzes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <HelpCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              No Quizzes Available
            </h2>
            <p className="text-gray-600 mb-6">
              Great job! You're all caught up.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {quizzes.map((quiz) => {
              const isTaken = quiz.submissions.length > 0
              const submission = isTaken ? quiz.submissions[0] : null
              
              return (
                <div
                  key={quiz.id}
                  className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200"
                >
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                          {quiz.subject.name}
                        </span>
                        {isTaken ? (
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Completed
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {quiz.timeLimit} mins
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-800 mb-2">
                        {quiz.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4">
                        {quiz.description || 'No description provided.'}
                      </p>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <span className="flex items-center">
                          <HelpCircle className="w-4 h-4 mr-2" />
                          {quiz.questions.length} Questions
                        </span>
                        <span className="flex items-center">
                          <Trophy className="w-4 h-4 mr-2" />
                          Max Score: {quiz.maxScore}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 min-w-[150px]">
                      {isTaken ? (
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-600 mb-1">Your Score</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {submission?.score !== null ? submission?.score : '-'}
                            <span className="text-sm text-gray-400 font-normal">/{quiz.maxScore}</span>
                          </p>
                        </div>
                      ) : (
                        <Button
                          onClick={() => handleStartQuiz(quiz)}
                          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-6 text-lg"
                        >
                          <PlayCircle className="w-5 h-5 mr-2" />
                          Start Quiz
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Quiz Modal */}
      {activeQuiz && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full h-[80vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{activeQuiz.title}</h2>
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <Clock className="w-4 h-4 mr-1" />
                  Time Remaining: {activeQuiz.timeLimit}:00 (Demo)
                </div>
              </div>
              <Button
                onClick={() => setActiveQuiz(null)}
                variant="ghost"
                className="text-gray-500"
              >
                Quit
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 p-8 overflow-y-auto">
              <div className="max-w-2xl mx-auto">
                <div className="mb-8">
                  <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">
                    Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}
                  </span>
                  <h3 className="text-xl font-medium text-gray-800 mt-2">
                    {activeQuiz.questions[currentQuestionIndex].questionText}
                  </h3>
                </div>

                <div className="space-y-4">
                  {activeQuiz.questions[currentQuestionIndex].answers.map((answer) => {
                    const isSelected = answers[activeQuiz.questions[currentQuestionIndex].id] === answer.id
                    return (
                      <button
                        key={answer.id}
                        onClick={() => handleAnswerSelect(activeQuiz.questions[currentQuestionIndex].id, answer.id)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 text-blue-800'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                            isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                          }`}>
                            {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                          </div>
                          {answer.answerText}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 flex justify-between items-center bg-gray-50 rounded-b-xl">
              <Button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                variant="outline"
              >
                Previous
              </Button>

              <div className="flex gap-2">
                {activeQuiz.questions.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-2 h-2 rounded-full ${
                      idx === currentQuestionIndex ? 'bg-blue-600' : 
                      answers[activeQuiz.questions[idx].id] ? 'bg-green-400' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>

              {currentQuestionIndex === activeQuiz.questions.length - 1 ? (
                <Button
                  onClick={handleSubmitQuiz}
                  className="bg-green-500 hover:bg-green-600 text-white"
                >
                  Submit Quiz
                </Button>
              ) : (
                <Button
                  onClick={() => setCurrentQuestionIndex(prev => Math.min(activeQuiz.questions.length - 1, prev + 1))}
                  className="bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Next
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
