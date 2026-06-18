import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "@/pages/Home";
import CourseDetailPage from "@/pages/CourseDetail";
import CourseLearnPage from "@/pages/CourseLearn";
import HomeworkListPage from "@/pages/HomeworkList";
import HomeworkDetailPage from "@/pages/HomeworkDetail";
import CertificatePage from "@/pages/Certificate";
import PublicCertificatePage from "@/pages/PublicCertificate";
import ProfilePage from "@/pages/Profile";
import LoginPage from "@/pages/Login";
import RegisterPage from "@/pages/Register";
import TeacherDashboardPage from "@/pages/TeacherDashboard";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/course/:id" element={<CourseDetailPage />} />
        <Route path="/course/:id/learn/:lessonId?" element={<CourseLearnPage />} />
        <Route path="/course/:id/homework" element={<HomeworkListPage />} />
        <Route path="/course/:id/homework/:homeworkId" element={<HomeworkDetailPage />} />
        <Route path="/certificate/:id" element={<CertificatePage />} />
        <Route path="/certificate/public/:certificateNo" element={<PublicCertificatePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/teacher/dashboard" element={<TeacherDashboardPage />} />
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-primary-600 mb-4">404</h1>
              <p className="text-gray-600 mb-6">页面不存在</p>
              <a href="/" className="text-primary-600 hover:text-primary-700 font-medium">
                返回首页
              </a>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  );
}
