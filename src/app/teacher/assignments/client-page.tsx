'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Plus, Edit, Trash2, Eye, Calendar, CheckCircle, Clock, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

interface Assignment {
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
  deadline: string
  maxScore: number
  submissionType: string
  instructions: string | null
  isActive: boolean
  submissions: { id: string }[]
}

interface TeacherAssignmentsClientProps {
  user: any
}

export default function TeacherAssignmentsClient({ user }: TeacherAssignmentsClientProps) {
  const { dict } = useLanguage()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  
  // Data for dropdowns
  const [subjects, setSubjects] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    classId: '',
    deadline: '',
    maxScore: 100,
    submissionType: 'TEXT',
    instructions: ''
  })

  useEffect(() => {
    fetchAssignments()
    fetchDropdownData()
  }, [])

  const fetchAssignments = async () => {
    try {
      const response = await fetch('/api/assignments')
      if (response.ok) {
        const data = await response.json()
        setAssignments(data)
      }
    } catch (error) {
      console.error('Error fetching assignments:', error)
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
        
        // Set default values if available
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const newAssignment = await response.json()
        // Refresh list to get included relations
        fetchAssignments()
        setShowCreateModal(false)
        resetForm()
      } else {
        alert('Failed to create assignment')
      }
    } catch (error) {
      console.error('Error creating assignment:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      subjectId: subjects.length > 0 ? subjects[0].id : '',
      classId: classes.length > 0 ? classes[0].id : '',
      deadline: '',
      maxScore: 100,
      submissionType: 'TEXT',
      instructions: ''
    })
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
              {dict.assignmentsPage.title}
            </h1>
            <p className="text-gray-600 text-lg">
              {dict.assignmentsPage.subtitle}
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>{dict.assignmentsPage.create}</span>
          </Button>
        </div>

        {assignments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="w-12 h-12 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {dict.assignmentsPage.noAssignments}
            </h2>
            <p className="text-gray-600 mb-6">
              {dict.assignmentsPage.startCreating}
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {dict.assignmentsPage.create}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignments.map((assignment) => {
              const deadlineDate = new Date(assignment.deadline)
              const isExpired = deadlineDate < new Date()
              
              return (
                <div
                  key={assignment.id}
                  className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      isExpired
                        ? 'bg-red-100 text-red-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {isExpired ? dict.assignmentsPage.closed : dict.assignmentsPage.active}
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
                    {assignment.title}
                  </h3>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 mr-2 text-blue-500" />
                      <span>{assignment.subject.name} - {assignment.class.name}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2 text-orange-500" />
                      <span>{deadlineDate.toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2 text-purple-500" />
                      <span>{assignment.submissions.length} submissions</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-sm">
                    <span className="text-gray-500">{dict.assignmentsPage.maxScore}: {assignment.maxScore}</span>
                    <span className="text-gray-500 capitalize">{assignment.submissionType.toLowerCase()}</span>
                  </div>
                </div>
              )
            })}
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
                  {dict.assignmentsPage.create}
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                  />
                </div>

                {/* Dropdowns for Subject and Class */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subject
                    </label>
                    <select
                      value={formData.subjectId}
                      onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white"
                    >
                      <option value="" disabled>Select Subject</option>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Class
                    </label>
                    <select
                      value={formData.classId}
                      onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white"
                    >
                      <option value="" disabled>Select Class</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {dict.assignmentsPage.deadline}
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {dict.assignmentsPage.submissionType}
                    </label>
                    <select
                      value={formData.submissionType}
                      onChange={(e) => setFormData({ ...formData, submissionType: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl"
                    >
                      <option value="TEXT">{dict.assignmentsPage.text}</option>
                      <option value="FILE">{dict.assignmentsPage.file}</option>
                      <option value="BOTH">{dict.assignmentsPage.both}</option>
                    </select>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white">
                  {dict.assignmentsPage.create}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
