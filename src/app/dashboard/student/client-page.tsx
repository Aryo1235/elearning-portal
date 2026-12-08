'use client'

import { Navigation } from '@/components/navigation'
import { BookOpen, FileText, HelpCircle, Trophy, Star, Clock } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

interface StudentDashboardClientProps {
  user: any
}

export default function StudentDashboardClient({ user }: StudentDashboardClientProps) {
  const { dict } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <Navigation userRole="STUDENT" />
      
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            {dict.studentDashboard.welcome.replace('{name}', user.name)}
          </h1>
          <p className="text-gray-600 text-lg">
            {dict.studentDashboard.subtitle}
          </p>
        </div>

        {/* Student Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.studentDashboard.completed}</p>
                <p className="text-3xl font-bold text-green-600">0</p>
                <p className="text-xs text-gray-500">{dict.studentDashboard.assignments}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.studentDashboard.quizScore}</p>
                <p className="text-3xl font-bold text-blue-600">0%</p>
                <p className="text-xs text-gray-500">{dict.studentDashboard.average}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.studentDashboard.materials}</p>
                <p className="text-3xl font-bold text-purple-600">0</p>
                <p className="text-xs text-gray-500">{dict.studentDashboard.available}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.studentDashboard.level}</p>
                <p className="text-3xl font-bold text-orange-600">Grade {user.studentProfile?.classes?.[0]?.gradeLevel || '-'}</p>
                <p className="text-xs text-gray-500">{user.studentProfile?.classes?.[0]?.name || 'No Class'}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Learning Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Tasks */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center mb-4">
              <Clock className="w-6 h-6 text-blue-500 mr-2" />
              <h2 className="text-2xl font-bold text-gray-800">{dict.studentDashboard.todayTasks}</h2>
            </div>
            <div className="space-y-3">
              <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-400">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-800">{dict.studentDashboard.noAssignments}</h3>
                    <p className="text-sm text-blue-600">{dict.studentDashboard.greatJob}</p>
                  </div>
                  <Star className="w-5 h-5 text-yellow-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Learning */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center mb-4">
              <BookOpen className="w-6 h-6 text-green-500 mr-2" />
              <h2 className="text-2xl font-bold text-gray-800">{dict.studentDashboard.startLearning}</h2>
            </div>
            <div className="space-y-3">
              <a
                href="/student/materials"
                className="block bg-green-50 hover:bg-green-100 rounded-lg p-4 transition-colors duration-200 border border-green-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-green-800">{dict.studentDashboard.browseMaterials}</h3>
                    <p className="text-sm text-green-600">{dict.studentDashboard.browseMaterialsDesc}</p>
                  </div>
                  <BookOpen className="w-5 h-5 text-green-600" />
                </div>
              </a>

              <a
                href="/student/quizzes"
                className="block bg-blue-50 hover:bg-blue-100 rounded-lg p-4 transition-colors duration-200 border border-blue-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-800">{dict.studentDashboard.takeQuiz}</h3>
                    <p className="text-sm text-blue-600">{dict.studentDashboard.takeQuizDesc}</p>
                  </div>
                  <HelpCircle className="w-5 h-5 text-blue-600" />
                </div>
              </a>

              <a
                href="/student/assignments"
                className="block bg-purple-50 hover:bg-purple-100 rounded-lg p-4 transition-colors duration-200 border border-purple-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-purple-800">{dict.studentDashboard.viewAssignments}</h3>
                    <p className="text-sm text-purple-600">{dict.studentDashboard.viewAssignmentsDesc}</p>
                  </div>
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Fun Learning Tips */}
        <div className="mt-8 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl p-6 border border-yellow-200">
          <div className="flex items-center mb-3">
            <Star className="w-6 h-6 text-yellow-500 mr-2" />
            <h3 className="text-xl font-bold text-yellow-800">{dict.studentDashboard.tipTitle}</h3>
          </div>
          <p className="text-yellow-700">
            {dict.studentDashboard.tipContent}
          </p>
        </div>
      </div>
    </div>
  )
}
