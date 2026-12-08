'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { signOut, useSession } from 'next-auth/react'
import { useLanguage } from '@/contexts/LanguageContext'
import { LanguageSwitcher } from '@/components/ui/language-switcher/language-switcher'
import { 
  Home, 
  Users, 
  BookOpen, 
  FileText, 
  HelpCircle, 
  BarChart3,
  LogOut,
  User,
  GraduationCap
} from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<any>
}

export function Navigation({ userRole }: { userRole: string }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { dict } = useLanguage()

  const getNavItems = (): NavItem[] => {
    switch (userRole) {
      case 'ADMIN':
        return [
          { href: '/dashboard/admin', label: dict.common.dashboard, icon: Home },
          { href: '/admin/users', label: dict.nav.users, icon: Users },
          { href: '/admin/classes', label: dict.nav.classes, icon: GraduationCap },
          { href: '/admin/subjects', label: dict.nav.subjects, icon: BookOpen },
          { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 }, // Add analytics to dictionary later if needed
        ]
      case 'TEACHER':
        return [
          { href: '/dashboard/teacher', label: dict.common.dashboard, icon: Home },
          { href: '/teacher/materials', label: dict.nav.materials, icon: BookOpen },
          { href: '/teacher/assignments', label: dict.nav.assignments, icon: FileText },
          { href: '/teacher/quizzes', label: dict.nav.quizzes, icon: HelpCircle },
          { href: '/teacher/grades', label: dict.nav.grades, icon: BarChart3 },
        ]
      case 'STUDENT':
        return [
          { href: '/dashboard/student', label: dict.common.dashboard, icon: Home },
          { href: '/student/materials', label: dict.materials.title, icon: BookOpen },
          { href: '/student/assignments', label: dict.nav.assignments, icon: FileText },
          { href: '/student/quizzes', label: dict.nav.quizzes, icon: HelpCircle },
          { href: '/student/grades', label: dict.nav.grades, icon: BarChart3 },
        ]
      case 'PARENT':
        return [
          { href: '/dashboard/parent', label: dict.common.dashboard, icon: Home },
          { href: '/parent/children', label: 'My Children', icon: User },
          { href: '/parent/progress', label: dict.nav.grades, icon: BarChart3 },
        ]
      default:
        return []
    }
  }

  const navItems = getNavItems()

  return (
    <nav className="bg-white shadow-lg rounded-xl p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-800">EduFun</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <LanguageSwitcher />
          <span className="text-sm text-gray-600 hidden md:inline-block">
            {dict.dashboard.welcomeBack}, {session?.user?.name}! 👋
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut()}
            className="text-red-500 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 mr-1" />
            {dict.common.logout}
          </Button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div className="flex space-x-1 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
