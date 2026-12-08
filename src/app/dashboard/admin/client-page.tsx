'use client'

import { Navigation } from '@/components/navigation'
import { Users, GraduationCap, BookOpen, BarChart3 } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'


export default function AdminDashboardClient() {
  const { dict } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <Navigation userRole="ADMIN" />
      
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            {/* {dict.adminDashboard.welcome.replace('{name}', user.name)} */}
          </h1>
          <p className="text-gray-600 text-lg">
            {dict.adminDashboard.subtitle}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.adminDashboard.totalUsers}</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.adminDashboard.classes}</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.adminDashboard.subjects}</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{dict.adminDashboard.activities}</p>
                <p className="text-3xl font-bold text-gray-900">0</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{dict.adminDashboard.quickActions}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="/admin/users"
              className="bg-blue-50 hover:bg-blue-100 rounded-lg p-4 text-center transition-colors duration-200 border border-blue-200"
            >
              <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold text-blue-800">{dict.adminDashboard.manageUsers}</h3>
              <p className="text-sm text-blue-600">{dict.adminDashboard.manageUsersDesc}</p>
            </a>

            <a
              href="/admin/classes"
              className="bg-green-50 hover:bg-green-100 rounded-lg p-4 text-center transition-colors duration-200 border border-green-200"
            >
              <GraduationCap className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold text-green-800">{dict.adminDashboard.manageClasses}</h3>
              <p className="text-sm text-green-600">{dict.adminDashboard.manageClassesDesc}</p>
            </a>

            <a
              href="/admin/subjects"
              className="bg-purple-50 hover:bg-purple-100 rounded-lg p-4 text-center transition-colors duration-200 border border-purple-200"
            >
              <BookOpen className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold text-purple-800">{dict.adminDashboard.manageSubjects}</h3>
              <p className="text-sm text-purple-600">{dict.adminDashboard.manageSubjectsDesc}</p>
            </a>

            <a
              href="/admin/analytics"
              className="bg-orange-50 hover:bg-orange-100 rounded-lg p-4 text-center transition-colors duration-200 border border-orange-200"
            >
              <BarChart3 className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <h3 className="font-semibold text-orange-800">{dict.adminDashboard.viewAnalytics}</h3>
              <p className="text-sm text-orange-600">{dict.adminDashboard.viewAnalyticsDesc}</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
