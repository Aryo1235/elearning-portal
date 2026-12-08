'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Trophy, TrendingUp, Calendar, FileText, HelpCircle } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

interface Grade {
  id: string
  score: number
  maxScore: number
  percentage: number
  gradeLetter: string | null
  createdAt: string
  subject: {
    name: string
  }
  assignment: {
    title: string
  } | null
  quiz: {
    title: string
  } | null
  teacher: {
    name: string
  }
}

interface StudentGradesClientProps {
  user: any
}

export default function StudentGradesClient({ user }: StudentGradesClientProps) {
  const { dict } = useLanguage()
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGrades()
  }, [])

  const fetchGrades = async () => {
    try {
      const response = await fetch('/api/grades')
      if (response.ok) {
        const data = await response.json()
        setGrades(data)
      }
    } catch (error) {
      console.error('Error fetching grades:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-100 border-green-200'
    if (percentage >= 80) return 'text-blue-600 bg-blue-100 border-blue-200'
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-100 border-yellow-200'
    if (percentage >= 60) return 'text-orange-600 bg-orange-100 border-orange-200'
    return 'text-red-600 bg-red-100 border-red-200'
  }

  const averageScore = grades.length > 0
    ? Math.round(grades.reduce((acc, curr) => acc + curr.percentage, 0) / grades.length)
    : 0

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
            My Grades
          </h1>
          <p className="text-gray-600 text-lg">
            Keep track of your academic progress
          </p>
        </div>

        {/* Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex items-center">
            <div className="p-4 bg-purple-100 rounded-full mr-4">
              <Trophy className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Average Score</p>
              <h3 className="text-3xl font-bold text-gray-800">{averageScore}%</h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex items-center">
            <div className="p-4 bg-blue-100 rounded-full mr-4">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Graded Items</p>
              <h3 className="text-3xl font-bold text-gray-800">{grades.length}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex items-center">
            <div className="p-4 bg-green-100 rounded-full mr-4">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Recent Performance</p>
              <h3 className="text-3xl font-bold text-gray-800">Good</h3>
            </div>
          </div>
        </div>

        {/* Grades List */}
        {grades.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              No Grades Yet
            </h2>
            <p className="text-gray-600 mb-6">
              Complete assignments and quizzes to see your grades here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {grades.map((grade) => (
              <div
                key={grade.id}
                className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${grade.assignment ? 'bg-blue-50' : 'bg-purple-50'}`}>
                      {grade.assignment ? (
                        <FileText className="w-6 h-6 text-blue-600" />
                      ) : (
                        <HelpCircle className="w-6 h-6 text-purple-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600 uppercase tracking-wide">
                          {grade.subject.name}
                        </span>
                        <span className="text-xs text-gray-400 flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {new Date(grade.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {grade.assignment?.title || grade.quiz?.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Graded by {grade.teacher.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Score</p>
                      <p className="text-xl font-bold text-gray-800">
                        {grade.score} <span className="text-sm font-normal text-gray-400">/ {grade.maxScore}</span>
                      </p>
                    </div>
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 text-2xl font-bold ${getGradeColor(grade.percentage)}`}>
                      {grade.gradeLetter || `${Math.round(grade.percentage)}%`}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
