
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import "./App.css";
import { useEffect, useState } from "react";
import api from "./services/api";

// Admin Pages
import * as Admin from "./admin";

// Teacher Pages
import * as Teacher from "./teacher";

//student
import * as Student from "./student";
// Public Pages
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import CoursesPage from "./pages/CoursesPage";

// Authentication Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const [siteName, setSiteName] = useState("E-Learning");
  const [siteLogo, setSiteLogo] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [siteDescription, setSiteDescription] = useState("");
  const [defaultLanguage, setDefaultLanguage] = useState("en");
  const [defaultTimezone, setDefaultTimezone] = useState("UTC");

  const [maintenance, setMaintenance] = useState<{
    title: string;
    message: string;
  } | null>(null);

  // Get current date and time using saved timezone
  const currentDateTime = new Date().toLocaleString(defaultLanguage, {
    timeZone: defaultTimezone,
  });

  // Load public website settings
  useEffect(() => {
    async function loadPublicGeneralSettings() {
      try {
        const response = await api.get<{
          data: {
            site_name: string;
            site_logo: string;
            support_email: string;
            site_url: string;
            site_description: string;
            default_language: string;
            default_timezone: string;
          };
        }>("/admin/settings/public/general");

        setSiteName(response.data.data.site_name || "E-Learning");
        setSiteLogo(response.data.data.site_logo || "");
        setSupportEmail(response.data.data.support_email || "");
        setSiteUrl(response.data.data.site_url || "");
        setSiteDescription(response.data.data.site_description || "");
        setDefaultLanguage(response.data.data.default_language || "en");
        setDefaultTimezone(response.data.data.default_timezone || "UTC");
      } catch (error) {
        console.error("Failed to load public site settings:", error);
      }
    }

    void loadPublicGeneralSettings();
  }, []);

  // Detect maintenance responses
  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 503) {
          setMaintenance({
            title:
              error.response.data.title || "Website Under Maintenance",
            message:
              error.response.data.message ||
              "We are currently improving our learning platform. Please try again later.",
          });
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptorId);
    };
  }, []);

  // Check whether current page is a dashboard
  const isDashboard =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/teacher") ||
    location.pathname.startsWith("/student");

  // Display maintenance page
  if (maintenance) {
    return (
      <div className="maintenance-page">
        <h1>{maintenance.title}</h1>
        <p>{maintenance.message}</p>
      </div>
    );
  }

  return (
    <div className="app">

      {/* Public Navigation Bar */}
      {!isDashboard && (
        <nav className="public-nav">
          <div className="nav-logo">
            <Link to="/" className="nav-logo-link">
              {siteLogo ? (
                <img
                  src={siteLogo}
                  alt={siteName}
                  className="nav-logo-image"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : null}

              <span>{siteName}</span>

              <span className="current-date-time">
                {currentDateTime}
              </span>
            </Link>
          </div>

          <div className="public-nav-links">
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/courses">Courses</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="nav-auth-links">
            <Link to="/login" className="nav-login">
              Login
            </Link>

            <Link to="/register" className="nav-register">
              Sign Up
            </Link>
          </div>
        </nav>
      )}

      {/* Application Routes */}
      <Routes>

        {/* Public Pages */}
        <Route
          path="/"
          element={
            <HomePage
              supportEmail={supportEmail}
              siteUrl={siteUrl}
              siteDescription={siteDescription}
            />
          }
        />

        <Route path="/about" element={<AboutPage />} />

        <Route path="/contact" element={<ContactPage />} />

        <Route path="/courses" element={<CoursesPage />} />

        {/* Authentication Pages */}
        <Route
          path="/login"
          element={
            <LoginPage
              onSwitchToRegister={() => navigate("/register")}
            />
          }
        />

        <Route
          path="/register"
          element={
            <RegisterPage
              onSwitchToLogin={() => navigate("/login")}
            />
          }
        />

        {/* Admin Pages */}
        <Route
          path="/admin/dashboard"
          element={<Admin.AdminDashboardPage />}
        />

        <Route
          path="/admin/users"
          element={<Admin.ManageUsersPage />}
        />

        <Route
          path="/admin/users/create"
          element={<Admin.CreateUserPage />}
        />

        <Route
          path="/admin/users/edit/:id"
          element={<Admin.EditUserPage />}
        />

        <Route
          path="/admin/settings"
          element={<Admin.SettingsPage />}
        />

        <Route
          path="/admin/courses"
          element={<Admin.AdminCoursesPage />}
        />

        {/* Teacher Dashboard */}
        <Route
          path="/teacher/dashboard"
          element={<Teacher.TeacherDashboardPage />}
        />

        {/* Teacher Courses */}
        <Route
          path="/teacher/courses"
          element={<Teacher.TeacherCoursesPage />}
        />

        <Route
          path="/teacher/courses/create"
          element={<Teacher.CreateCoursePage />}
        />

        <Route
          path="/teacher/courses/:id"
          element={<Teacher.CourseDetailsPage />}
        />

        <Route
          path="/teacher/courses/:id/edit"
          element={<Teacher.EditCoursePage />}
        />

        {/* Teacher Lessons */}
        <Route
          path="/teacher/lessons"
          element={<Teacher.TeacherLessons />}
        />

        <Route
          path="/teacher/lessons/create/:id"
          element={<Teacher.CreateLesson />}
        />

        <Route
          path="/teacher/lessons/edit/:id"
          element={<Teacher.EditLesson />}
        />

        <Route
          path="/teacher/lessons/:id"
          element={<Teacher.LessonDetails />}
        />

        {/* Teacher Assignments */}
        <Route
          path="/teacher/assignments"
          element={<Teacher.TeacherAssignmentsPage />}
        />

        <Route
          path="/teacher/assignments/create"
          element={<Teacher.CreateAssignmentPage />}
        />

        <Route
          path="/teacher/assignments/edit/:id"
          element={<Teacher.EditAssignmentPage />}
        />

        <Route
          path="/teacher/assignments/:id"
          element={<Teacher.AssignmentDetailsPage />}
        />

        {/* Teacher Submissions */}
        <Route
          path="/teacher/submissions"
          element={<Teacher.SubmissionsPage />}
        />

        <Route
          path="/teacher/submissions/grade/:id"
          element={<Teacher.GradeSubmissionPage />}
        />

        {/* Teacher Exam Management */}
        <Route
          path="/teacher/exams"
          element={<Teacher.TeacherExamsPage />}
        />

        <Route
          path="/teacher/exams/create"
          element={<Teacher.CreateExamPage />}
        />

        <Route
          path="/teacher/exams/edit/:id"
          element={<Teacher.EditExamPage />}
        />

        <Route
          path="/teacher/exams/:id"
          element={<Teacher.ExamDetailsPage />}
        />

        {/* Teacher Gradebook - Course Selection */}
        <Route
          path="/teacher/gradebook"
          element={<Teacher.TeacherGradebookCoursesPage />}
        />

        {/* Teacher Gradebook - Selected Course */}
        <Route
          path="/teacher/gradebook/:courseId"
          element={<Teacher.TeacherGradebookPage />}
        />
        <Route
    path="/teacher/grades/course/:courseId/students"
    element={<Teacher.CourseStudentsPage />}
/>
       <Route
    path="/teacher/grades"
    element={<Teacher.TeacherGradesPage />}
/>

<Route
    path="/teacher/grades/create"
    element={<Teacher.CreateGradePage />}
/>

      {/*   teacher data           */}
{/* Student Dashboard */}
<Route
    path="/student/dashboard"
    element={<Student.StudentDashboardPage />}
/>

{/* Student Courses */}
<Route
    path="/student/courses"
    element={<Student.StudentCoursesPage />}
/>
<Route
    path="/student/courses/:id"
    element={<Student.CourseDetailsPage />}
/>

{/* Student Lessons */}
<Route
    path="/student/lessons"
    element={<Student.StudentLessonsPage />}
/>
<Route
    path="/student/lessons/:id"
    element={<Student.LessonDetailsPage />}
/>

{/* Student Assignments */}
<Route
    path="/student/assignments"
    element={<Student.StudentAssignmentsPage />}
/>
<Route
    path="/student/assignments/:id"
    element={<Student.AssignmentDetailsPage />}
/>
<Route
    path="/student/assignments/:id/submit"
    element={<Student.SubmitAssignmentPage />}
/>

{/* Student Exams */}
<Route path="/student/exams" element={<Student.StudentExamsPage />} />
<Route path="/student/exams/:id" element={<Student.ExamDetailsPage />} />
<Route path="/student/exams/:id/take" element={<Student.TakeExamPage />} />


{/* Student Enrollment */}
<Route path="/student/enrollment" element={<Student.EnrollmentPage />} />
{/*}
<Route
    path="/student/grades"
    element={<Student.StudentGradesPage />}
/>
<Route
    path="/student/grades/:id"
    element={<Student.GradeDetailsPage />}
/>


Student Certificates *
<Route
    path="/student/certificates"
    element={<Student.StudentCertificatesPage />}
/>
<Route
    path="/student/certificates/:id"
    element={<Student.CertificateDetailsPage />}
/> */}
        {/* 404 Page */}
        <Route
          path="*"
          element={<h1>404 - Page Not Found</h1>}
        />

      </Routes>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
