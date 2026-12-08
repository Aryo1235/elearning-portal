import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

async function main() {
  console.log('🌱 Seeding database (10 records per table)...')

  // Clean up existing data (order matters due to relations)
  await prisma.grade.deleteMany()
  await prisma.submission.deleteMany()
  await prisma.answer.deleteMany()
  await prisma.question.deleteMany()
  await prisma.quiz.deleteMany()
  await prisma.assignment.deleteMany()
  await prisma.material.deleteMany()
  await prisma.subject.deleteMany()
  await prisma.parentStudent.deleteMany()
  await prisma.parentProfile.deleteMany()
  await prisma.studentProfile.deleteMany()
  await prisma.teacherProfile.deleteMany()
  await prisma.class.deleteMany()
  await prisma.user.deleteMany()

  console.log('🧹 Cleaned up database')

  // Create 10 classes
  const classes = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.class.create({
        data: {
          name: `Class ${i + 1} - Grade ${(i % 6) + 1}`,
          gradeLevel: (i % 6) + 1,
          academicYear: '2024-2025',
        },
      })
    )
  )
  console.log('✅ Created 10 classes')

  // Create 1 admin user
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@school.com',
      password: await bcrypt.hash('demo123', 12),
      name: 'School Administrator',
      role: 'ADMIN',
    },
  })

  // Create 10 teacher users (and profiles)
  const teacherUsers = await Promise.all(
    Array.from({ length: 10 }).map(async (_, i) =>
      prisma.user.create({
        data: {
          email: `teacher${i + 1}@school.com`,
          password: await bcrypt.hash('demo123', 12),
          name: `Teacher ${i + 1}`,
          role: 'TEACHER',
          teacherProfile: { create: {} },
        },
        include: { teacherProfile: true },
      })
    )
  )
  console.log('✅ Created 10 teachers')

  // Create 10 student users (and profiles) and assign classes
  const studentUsers = await Promise.all(
    Array.from({ length: 10 }).map(async (_, i) =>
      prisma.user.create({
        data: {
          email: `student${i + 1}@school.com`,
          password: await bcrypt.hash('demo123', 12),
          name: `Student ${i + 1}`,
          role: 'STUDENT',
          studentProfile: {
            create: {
              classes: { connect: [{ id: classes[i % classes.length].id }] },
            },
          },
        },
        include: { studentProfile: true },
      })
    )
  )
  console.log('✅ Created 10 students')

  // Create 10 parent users (and profiles)
  const parentUsers = await Promise.all(
    Array.from({ length: 10 }).map(async (_, i) =>
      prisma.user.create({
        data: {
          email: `parent${i + 1}@school.com`,
          password: await bcrypt.hash('demo123', 12),
          name: `Parent ${i + 1}`,
          role: 'PARENT',
          parentProfile: { create: {} },
        },
        include: { parentProfile: true },
      })
    )
  )
  console.log('✅ Created 10 parents')

  // Link each parent to a student (ParentStudent)
  const parentStudents = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.parentStudent.create({
        data: {
          parentId: parentUsers[i].parentProfile!.id,
          studentId: studentUsers[i].studentProfile!.id,
        },
      })
    )
  )
  console.log('✅ Created 10 parent-student links')

  // Create 10 subjects and assign to classes & teachers
  const subjects = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.subject.create({
        data: {
          name: `Subject ${i + 1}`,
          description: `Description for Subject ${i + 1}`,
          classId: classes[i % classes.length].id,
          teacherId: teacherUsers[i % teacherUsers.length].teacherProfile!.id,
        },
      })
    )
  )
  console.log('✅ Created 10 subjects')

  // Create 10 materials
  const materials = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.material.create({
        data: {
          title: `Material ${i + 1}`,
          description: `Material ${i + 1} description`,
          content: `Content for material ${i + 1}`,
          subjectId: subjects[i % subjects.length].id,
          teacherId: teacherUsers[i % teacherUsers.length].id,
          classId: classes[i % classes.length].id,
          status: i % 2 === 0 ? 'PUBLISHED' : 'DRAFT',
          fileType: i % 2 === 0 ? 'TEXT' : 'PDF',
        },
      })
    )
  )
  console.log('✅ Created 10 materials')

  // Create 10 assignments
  const assignments = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.assignment.create({
        data: {
          title: `Assignment ${i + 1}`,
          description: `Instructions for assignment ${i + 1}`,
          subjectId: subjects[i % subjects.length].id,
          classId: classes[i % classes.length].id,
          teacherId: teacherUsers[i % teacherUsers.length].id,
          deadline: new Date(Date.now() + (i + 3) * 24 * 60 * 60 * 1000),
          maxScore: 100,
          submissionType: i % 3 === 0 ? 'BOTH' : i % 3 === 1 ? 'FILE' : 'TEXT',
          instructions: `Please complete assignment ${i + 1}`,
        },
      })
    )
  )
  console.log('✅ Created 10 assignments')

  // Create 10 quizzes
  const quizzes = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.quiz.create({
        data: {
          title: `Quiz ${i + 1}`,
          description: `Short quiz ${i + 1}`,
          subjectId: subjects[i % subjects.length].id,
          classId: classes[i % classes.length].id,
          teacherId: teacherUsers[i % teacherUsers.length].id,
          timeLimit: 10 + (i % 3) * 5,
          maxScore: 50,
          passingScore: 30,
        },
      })
    )
  )
  console.log('✅ Created 10 quizzes')

  // Create 10 questions (distributed across quizzes)
  const questions = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.question.create({
        data: {
          quizId: quizzes[i % quizzes.length].id,
          questionText: `Question ${i + 1} for quiz ${quizzes[i % quizzes.length].title}`,
          score: 10,
          orderIndex: i,
        },
      })
    )
  )
  console.log('✅ Created 10 questions')

  // Create 10 answers (one per question, one marked correct)
  const answers = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      prisma.answer.create({
        data: {
          questionId: questions[i].id,
          answerText: `Answer A for Q${i + 1}`,
          isCorrect: true,
          orderIndex: 0,
        },
      })
    )
  )
  console.log('✅ Created 10 answers')

  // Create 10 submissions (mix of assignment/quiz/material submissions)
  const submissions = await Promise.all(
    Array.from({ length: 10 }).map((_, i) => {
      const studentProfileId = studentUsers[i % studentUsers.length].studentProfile!.id
      if (i % 3 === 0) {
        // assignment submission
        return prisma.submission.create({
          data: {
            studentId: studentProfileId,
            assignmentId: assignments[i % assignments.length].id,
            submissionText: `Submission text ${i + 1}`,
            score: Math.floor(60 + Math.random() * 40),
            gradedBy: teacherUsers[i % teacherUsers.length].id,
            gradedAt: new Date(),
          },
        })
      }
      if (i % 3 === 1) {
        // quiz submission
        return prisma.submission.create({
          data: {
            studentId: studentProfileId,
            quizId: quizzes[i % quizzes.length].id,
            submissionText: `Quiz submission ${i + 1}`,
            score: Math.floor(30 + Math.random() * 20),
            gradedBy: teacherUsers[i % teacherUsers.length].id,
            gradedAt: new Date(),
          },
        })
      }
      // material submission (e.g., reflection)
      return prisma.submission.create({
        data: {
          studentId: studentProfileId,
          materialId: materials[i % materials.length].id,
          submissionText: `Material reflection ${i + 1}`,
        },
      })
    })
  )
  console.log('✅ Created 10 submissions')

  // Create 10 grades
  const grades = await Promise.all(
    Array.from({ length: 10 }).map((_, i) => {
      const score = Math.floor(60 + Math.random() * 40)
      const max = 100
      const percentage = (score / max) * 100
      const gradeLetter = percentage >= 85 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'D'
      return prisma.grade.create({
        data: {
          studentId: studentUsers[i % studentUsers.length].studentProfile!.id,
          subjectId: subjects[i % subjects.length].id,
          assignmentId: assignments[i % assignments.length].id,
          score,
          maxScore: max,
          percentage,
          gradeLetter,
          teacherId: teacherUsers[i % teacherUsers.length].id,
        },
      })
    })
  )
  console.log('✅ Created 10 grades')

  console.log('🎉 Database seeding completed!')
  console.log('')
  console.log('Demo accounts:')
  console.log('Admin: admin@school.com / demo123')
  console.log('First teacher: teacher1@school.com / demo123')
  console.log('First student: student1@school.com / demo123')
  console.log('First parent: parent1@school.com / demo123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })