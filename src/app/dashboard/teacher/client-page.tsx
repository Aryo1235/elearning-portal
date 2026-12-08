'use client'

import { Navigation } from '@/components/navigation'
import { BookOpen, FileText, HelpCircle, Users, TrendingUp, Award } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

interface TeacherDashboardClientProps {
  user: any
}

export default function TeacherDashboardClient({ user }: TeacherDashboardClientProps) {
  const { dict } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <Navigation userRole="TEACHER" />
      
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            {dict.teacherDashboard.welcome.replace('{name}', user.name)}
          </h1>
          <p className="text-gray-600 text-lg">
            {dict.teacherDashboard.subtitle}
          </p>
        </div>

        {/* Teacher Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.teacherDashboard.materials}</p>
                <p className="text-3xl font-bold text-blue-600">0</p>
                <p className="text-xs text-gray-500">{dict.teacherDashboard.created}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.teacherDashboard.assignments}</p>
                <p className="text-3xl font-bold text-green-600">0</p>
                <p className="text-xs text-gray-500">{dict.teacherDashboard.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.teacherDashboard.quizzes}</p>
                <p className="text-3xl font-bold text-purple-600">0</p>
                <p className="text-xs text-gray-500">{dict.teacherDashboard.created}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.teacherDashboard.students}</p>
                <p className="text-3xl font-bold text-orange-600">0</p>
                <p className="text-xs text-gray-500">{dict.teacherDashboard.inYourClasses}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Teaching Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Teaching Tools */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center mb-4">
              <TrendingUp className="w-6 h-6 text-blue-500 mr-2" />
              <h2 className="text-2xl font-bold text-gray-800">{dict.teacherDashboard.teachingTools}</h2>
            </div>
            <div className="space-y-3">
              <a
                href="/teacher/materials"
                className="block bg-blue-50 hover:bg-blue-100 rounded-lg p-4 transition-colors duration-200 border border-blue-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-800">{dict.teacherDashboard.createMaterials}</h3>
                    <p className="text-sm text-blue-600">{dict.teacherDashboard.createMaterialsDesc}</p>
                  </div>
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
              </a>

              <a
                href="/teacher/assignments"
                className="block bg-green-50 hover:bg-green-100 rounded-lg p-4 transition-colors duration-200 border border-green-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-green-800">{dict.teacherDashboard.createAssignments}</h3>
                    <p className="text-sm text-green-600">{dict.teacherDashboard.createAssignmentsDesc}</p>
                  </div>
                  <FileText className="w-5 h-5 text-green-600" />
                </div>
              </a>

              <a
                href="/teacher/quizzes"
                className="block bg-purple-50 hover:bg-purple-100 rounded-lg p-4 transition-colors duration-200 border border-purple-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-purple-800">{dict.teacherDashboard.buildQuizzes}</h3>
                    <p className="text-sm text-purple-600">{dict.teacherDashboard.buildQuizzesDesc}</p>
                  </div>
                  <HelpCircle className="w-5 h-5 text-purple-600" />
                </div>
              </a>
            </div>
          </div>

          {/* Student Progress */}
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center mb-4">
              <Award className="w-6 h-6 text-green-500 mr-2" />
              <h2 className="text-2xl font-bold text-gray-800">{dict.teacherDashboard.recentActivity}</h2>
            </div>
            <div className="space-y-3">
              <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-gray-300">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{dict.teacherDashboard.noSubmissions}</h3>
                    <p className="text-sm text-gray-600">{dict.teacherDashboard.noSubmissionsDesc}</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-gray-400" />
                </div>
              </div>

              <div className="bg-yellow-50 rounded-lg p-4 border-l-4 border-yellow-400">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-yellow-800">{dict.teacherDashboard.readyToGrade}</h3>
                    <p className="text-sm text-yellow-600">{dict.teacherDashboard.readyToGradeDesc.replace('{count}', '0')}</p>
                  </div>
                  <FileText className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Teaching Inspiration */}
        <div className="mt-8 bg-gradient-to-r from-pink-100 to-purple-100 rounded-xl p-6 border border-pink-200">
          <div className="flex items-center mb-3">
            <Award className="w-6 h-6 text-pink-500 mr-2" />
            <h3 className="text-xl font-bold text-pink-800">{dict.teacherDashboard.inspirationTitle}</h3>
          </div>
          <p className="text-pink-700 whitespace-pre-line">
            {dict.teacherDashboard.inspirationContent}
          </p>
        </div>
      </div>
    </div>
  )
}
