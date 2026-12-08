'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { requireStudent } from '@/lib/auth-utils'
import { BookOpen, Download, Eye, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Material {
  id: string
  title: string
  description: string | null
  content: string | null
  fileUrl: string | null
  fileType: string | null
  status: string
  subject: {
    name: string
    class: {
      name: string
      gradeLevel: number
    }
  }
  teacher: {
    name: string
  }
  createdAt: string
}

export default function StudentMaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null)

  useEffect(() => {
    fetchMaterials()
  }, [])

  const fetchMaterials = async () => {
    try {
      const response = await fetch('/api/student/materials')
      if (response.ok) {
        const data = await response.json()
        setMaterials(data)
      }
    } catch (error) {
      console.error('Error fetching materials:', error)
    } finally {
      setLoading(false)
    }
  }

  const openMaterial = (material: Material) => {
    setSelectedMaterial(material)
  }

  const closeMaterial = () => {
    setSelectedMaterial(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
        <Navigation userRole="STUDENT" />
        <div className="max-w-7xl mx-auto flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your learning materials... 📚</p>
          </div>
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
            Your Learning Materials 📚
          </h1>
          <p className="text-gray-600 text-lg">
            Explore fun lessons and activities prepared just for you! 🌟
          </p>
        </div>

        {materials.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-gray-100">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              No materials yet! 🌱
            </h2>
            <p className="text-gray-600 mb-6">
              Your teacher hasn't uploaded any materials yet. Check back soon for new lessons!
            </p>
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <p className="text-yellow-800">
                💡 <strong>Learning Tip:</strong> While you wait, practice what you've already learned! 
                Try counting objects around you or reading simple words.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materials.map((material) => (
              <div
                key={material.id}
                className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <BookOpen className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">
                      {material.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {material.subject.name} • Grade {material.subject.class.gradeLevel}
                    </p>
                  </div>
                </div>

                {material.description && (
                  <p className="text-gray-600 mb-4 text-sm">
                    {material.description}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs text-gray-500">
                    By {material.teacher.name}
                  </div>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                    <span className="text-xs text-gray-500">New!</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={() => openMaterial(material)}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View
                  </Button>
                  {material.fileUrl && (
                    <Button
                      variant="outline"
                      className="bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-600"
                      onClick={() => window.open(material.fileUrl!, '_blank')}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Material Viewer Modal */}
      {selectedMaterial && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                    <BookOpen className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      {selectedMaterial.title}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {selectedMaterial.subject.name} • Grade {selectedMaterial.subject.class.gradeLevel}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={closeMaterial}
                  variant="ghost"
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>

              {selectedMaterial.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">About this lesson:</h3>
                  <p className="text-gray-600">{selectedMaterial.description}</p>
                </div>
              )}

              {selectedMaterial.content && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Lesson Content:</h3>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedMaterial.content}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  Created by {selectedMaterial.teacher.name}
                </div>
                <div className="flex space-x-2">
                  {selectedMaterial.fileUrl && (
                    <Button
                      onClick={() => window.open(selectedMaterial.fileUrl!, '_blank')}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  )}
                  <Button
                    onClick={closeMaterial}
                    variant="outline"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}