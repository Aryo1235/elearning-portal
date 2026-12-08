'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { FileText, Calendar, CheckCircle, Clock, Upload, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/contexts/LanguageContext'

interface Assignment {
  id: string
  title: string
  description: string | null
  teacher: {
    name: string
  }
  subject: {
    name: string
  }
  deadline: string
  maxScore: number
  submissionType: string
  instructions: string | null
  submissions: {
    id: string
    submittedAt: string
    score: number | null
  }[]
}

interface StudentAssignmentsClientProps {
  user: any
}

export default function StudentAssignmentsClient({ user }: StudentAssignmentsClientProps) {
  const { dict } = useLanguage()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [submissionText, setSubmissionText] = useState('')

  useEffect(() => {
    fetchAssignments()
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Mock submission for now since we haven't built the submission API
    alert('Submission feature coming soon! 🚀')
    setSelectedAssignment(null)
  }

  const getTimeStatus = (deadline: string) => {
    const now = new Date()
    const due = new Date(deadline)
    const diff = due.getTime() - now.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (diff < 0) return { text: dict.assignmentsPage.overdue, color: 'text-red-600', bg: 'bg-red-100' }
    if (days > 0) return { text: `${days} ${dict.assignmentsPage.daysLeft}`, color: 'text-green-600', bg: 'bg-green-100' }
    return { text: `${hours} ${dict.assignmentsPage.hoursLeft}`, color: 'text-orange-600', bg: 'bg-orange-100' }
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
            {dict.assignmentsPage.studentTitle}
          </h1>
          <p className="text-gray-600 text-lg">
            {dict.assignmentsPage.studentSubtitle}
          </p>
        </div>

        {assignments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {dict.assignmentsPage.noStudentAssignments}
            </h2>
            <p className="text-gray-600 mb-6">
              {dict.assignmentsPage.greatJob}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {assignments.map((assignment) => {
              const status = getTimeStatus(assignment.deadline)
              const isSubmitted = assignment.submissions.length > 0
              const submission = isSubmitted ? assignment.submissions[0] : null
              
              return (
                <div
                  key={assignment.id}
                  className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200"
                >
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                          {assignment.subject.name}
                        </span>
                        {isSubmitted ? (
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {dict.assignmentsPage.submitted}
                          </span>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center ${status.bg} ${status.color}`}>
                            <Clock className="w-3 h-3 mr-1" />
                            {status.text}
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-bold text-gray-800 mb-2">
                        {assignment.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4">
                        {assignment.description}
                      </p>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(assignment.deadline).toLocaleDateString()} {new Date(assignment.deadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        <span className="flex items-center">
                          <AlertCircle className="w-4 h-4 mr-2" />
                          {dict.assignmentsPage.maxScore}: {assignment.maxScore}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 min-w-[150px]">
                      {isSubmitted ? (
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-600 mb-1">{dict.assignmentsPage.grade}</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {submission?.score !== null ? submission?.score : '-'}
                            <span className="text-sm text-gray-400 font-normal">/{assignment.maxScore}</span>
                          </p>
                        </div>
                      ) : (
                        <Button
                          onClick={() => setSelectedAssignment(assignment)}
                          className="w-full bg-blue-500 hover:bg-blue-600 text-white py-6 text-lg"
                        >
                          {dict.assignmentsPage.submit}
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

      {/* Submission Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {dict.assignmentsPage.submit}: {selectedAssignment.title}
                </h2>
                <Button
                  onClick={() => setSelectedAssignment(null)}
                  variant="ghost"
                  className="text-gray-500"
                >
                  ✕
                </Button>
              </div>

              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h3 className="font-semibold text-blue-800 mb-2">{dict.assignmentsPage.instructions}</h3>
                <p className="text-blue-700 text-sm whitespace-pre-wrap">
                  {selectedAssignment.instructions || selectedAssignment.description}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {(selectedAssignment.submissionType === 'TEXT' || selectedAssignment.submissionType === 'BOTH') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Answer 📝
                    </label>
                    <textarea
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                      placeholder="Type your answer here..."
                    />
                  </div>
                )}

                {(selectedAssignment.submissionType === 'FILE' || selectedAssignment.submissionType === 'BOTH') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload File 📁
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors cursor-pointer bg-gray-50">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">Click to upload or drag and drop</p>
                    </div>
                  </div>
                )}

                <Button type="submit" className="w-full bg-green-500 hover:bg-green-600 text-white py-4 text-lg">
                  {dict.assignmentsPage.submit}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
