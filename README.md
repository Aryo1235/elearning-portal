# 🎓 EduFun Portal - Child-Friendly E-Learning Platform

A comprehensive, secure, and engaging web-based E-Learning Portal designed specifically for elementary schools. Built with modern technologies and child-friendly design principles.

## ✨ Features

### 👥 User Roles
- **School Admin**: Manage teachers, students, classes, and subjects
- **Teacher**: Create learning materials, assignments, and quizzes
- **Student**: View materials, submit assignments, take quizzes
- **Parent**: Monitor child's academic progress (optional)

### 📚 Core Functionality
- **Learning Materials**: Upload and manage educational content (PDF, video, text)
- **Assignments**: Create assignments with deadlines and submission tracking
- **Quizzes**: Build interactive quizzes with automatic grading
- **Progress Tracking**: Monitor student performance and learning outcomes
- **Class Management**: Organize students by grade levels (VII, VIII, IX)
- **Subject Management**: Curriculum organization per class

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS 3
- **Authentication**: NextAuth.js with credentials provider
- **Database**: PostgreSQL with Prisma ORM
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Custom components with child-friendly design
- **Icons**: Lucide React
- **Styling**: Tailwind CSS with custom theme

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### 1. Clone and Install
```bash
git clone <repository-url>
cd elearning-portal
npm install
```

### 2. Environment Setup
Copy `.env.local.example` to `.env.local` and configure:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/elearning_portal"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

### 3. Database Setup
```bash
# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see your application!

## 👤 Demo Accounts

### Admin Account
- **Email**: `admin@school.com`
- **Password**: `demo123`
- **Role**: School Administrator

### Teacher Account
- **Email**: `teacher.math@school.com` 
- **Password**: `demo123`
- **Role**: Teacher

### Student Account
- **Email**: `student1@school.com`
- **Password**: `demo123`
- **Role**: Student

## 📁 Project Structure

```
elearning-portal/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (dashboard)/       # Role-based dashboards
│   │   ├── api/               # API routes
│   │   └── globals.css        # Global styles
│   ├── components/            # Reusable UI components
│   ├── lib/                   # Utilities and configurations
│   └── types/                 # TypeScript type definitions
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
└── public/                    # Static assets
```

## 🎨 Design Philosophy

### Child-Friendly Design
- **Colors**: Soft, bright colors that are engaging but not overwhelming
- **Typography**: Large, readable fonts with clear hierarchy
- **Icons**: Simple, colorful emoji-style icons
- **Layout**: Card-based design with generous spacing
- **Animations**: Subtle transitions, no flashing effects

### Accessibility
- WCAG 2.1 AA compliance for color contrast
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Simple language appropriate for elementary students

## 🔒 Security Features

### Authentication & Authorization
- Role-based access control (RBAC)
- Secure session management with NextAuth.js
- Password hashing with bcrypt (12 salt rounds)
- JWT tokens with short expiration times

### Data Protection
- Input validation with Zod schemas
- SQL injection prevention through Prisma ORM
- XSS protection with React's built-in escaping
- File upload security with type validation
- HTTPS enforcement in production

### Child Safety
- Content filtering for uploaded materials
- Privacy protection for student data (COPPA compliance)
- Audit logging for administrative actions
- Session timeout for inactive users

## 🎯 Key Pages

### Authentication
- **Login Page**: Role-based authentication with child-friendly interface

### Admin Dashboard
- **User Management**: Create/edit/delete teachers, students, parents
- **Class Management**: Create classes (grades VII-IX), assign teachers
- **Subject Management**: Add subjects to classes
- **Platform Monitoring**: View system usage and statistics

### Teacher Dashboard
- **Content Creation**: Upload learning materials (PDF, video, text)
- **Assignment Management**: Create assignments with deadlines
- **Quiz Builder**: Create multiple-choice quizzes
- **Grading Interface**: Review and grade student submissions
- **Student Overview**: View class rosters and progress

### Student Dashboard
- **Learning Materials**: Browse and view published materials
- **Assignment Submission**: Submit homework and projects
- **Quiz Interface**: Take interactive quizzes with immediate feedback
- **Progress Tracking**: View grades and learning progress

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables
4. Deploy!

### Environment Variables for Production
```env
DATABASE_URL=<your-production-database-url>
NEXTAUTH_URL=<your-production-url>
NEXTAUTH_SECRET=<generate-strong-secret>
```

## 📚 Database Schema

The application uses a comprehensive PostgreSQL schema with the following main entities:

- **Users**: Authentication and role management
- **Classes**: Grade levels and academic organization
- **Subjects**: Curriculum subjects per class
- **Materials**: Educational content (PDF, video, text)
- **Assignments**: Homework and projects with deadlines
- **Quizzes**: Interactive assessments with questions and answers
- **Submissions**: Student work submissions
- **Grades**: Performance tracking and analytics

## 🔧 Development Commands

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:push      # Push schema changes
npm run db:seed      # Seed database with demo data
npm run db:studio    # Open Prisma Studio

# Code Quality
npm run lint         # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with love for elementary school education
- Inspired by the need for child-friendly digital learning platforms
- Special thanks to the open-source community for amazing tools and libraries

---

**Made with ❤️ for elementary school students and educators**