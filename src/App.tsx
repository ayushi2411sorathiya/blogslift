
import React from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { BlogProvider } from "./context/BlogContext";
import Layout from "./components/Layout";
import AdminLayout from "./components/admin/AdminLayout";
import DynamicFavicon from "./components/DynamicFavicon";
import Index from "./pages/Index";
import Blogs from "./pages/Blogs";
import BlogDetail from "./pages/BlogDetail";
import CreateBlog from "./pages/CreateBlog";
import EditBlog from "./pages/EditBlog";
import Ebooks from "./pages/Ebooks";
import EbookDetail from "./pages/EbookDetail";
import CreateEbook from "./pages/CreateEbook";
import MyPurchases from "./pages/MyPurchases";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Coins from "./pages/Coins";
import NotFound from "./pages/NotFound";
import { SettingsProvider } from './context/SettingsContext';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import UploadPDF from './pages/UploadPDF';
import PDFList from './pages/admin/PDFList';
import Quiz from './pages/Quiz';
import DynamicPage from './pages/DynamicPage';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import GoogleCallback from './pages/GoogleCallback';
import NotificationsPage from './pages/Notifications';
import Contact from './pages/Contact';
import UserProfile from './pages/UserProfile';
import SearchResults from './pages/SearchResults';
const AdminFAQ = React.lazy(() => import('./pages/admin/FAQ'));
const AdminContactMessages = React.lazy(() => import('./pages/admin/ContactMessages'));

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminBlogs from "./pages/admin/Blogs";
import AdminEbooks from "./pages/admin/Ebooks";
import AdminUsers from "./pages/admin/Users";
import AdminCategories from "./pages/admin/Categories";
import AdminComments from "./pages/admin/Comments";
import AdminAds from "./pages/admin/Ads";
import AdminCoins from "./pages/admin/Coins";
import AdminSettings from "./pages/admin/Settings";
import AdminNotifications from "./pages/admin/Notifications";
import AdminQuiz from "./pages/admin/Quiz";
import QuizSubmissions from "./pages/admin/QuizSubmissions";
const AdminFestivalTheme = React.lazy(() => import('./pages/admin/FestivalTheme.tsx'));

// Create a client
const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    // <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BlogProvider>
            <SettingsProvider>
              <ThemeProvider>
                <TooltipProvider>
                  <DynamicFavicon />
                  <Sonner position="bottom-right" closeButton richColors />
                  <BrowserRouter>
                    <React.Suspense fallback={<div className="p-6">Loading...</div>}>
                    <Routes>
                      <Route path="/" element={<Layout />}>
                        <Route index element={<Index />} />
                        <Route path="blogs" element={<Blogs />} />
                        <Route path="blog/:id" element={<BlogDetail />} />
                        <Route path="create-blog" element={<CreateBlog />} />
                        <Route path="edit-blog/:id" element={<EditBlog />} />
                        <Route path="ebooks" element={<Ebooks />} />
                        <Route path="ebook/:id" element={<EbookDetail />} />
                        <Route path="create-ebook" element={<CreateEbook />} />
                        <Route path="login" element={<Login />} />
                        <Route path="register" element={<Register />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="coins" element={<Coins />} />
                        <Route path="forgot-password" element={<ForgotPassword />} />
                        <Route path="reset-password/:token" element={<ResetPassword />} />
                        <Route path="upload-pdf" element={<UploadPDF />} />
                        <Route path="my-purchases" element={<MyPurchases />} />
                        <Route path="quiz" element={<Quiz />} />
                        <Route path="page/:pageType" element={<DynamicPage />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="terms" element={<Terms />} />
                        <Route path="privacy" element={<Privacy />} />
                        <Route path="notifications" element={<NotificationsPage />} />
                        <Route path="search" element={<SearchResults />} />
                        <Route path="user/:userId" element={<UserProfile />} />
                        <Route path="auth/google/callback" element={<GoogleCallback />} />
                        <Route path="*" element={<NotFound />} />
                      </Route>
                      
                      {/* Admin Routes */}
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="blogs" element={<AdminBlogs />} />
                        <Route path="ebooks" element={<AdminEbooks />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="categories" element={<AdminCategories />} />
                        <Route path="comments" element={<AdminComments />} />
                        <Route path="ads" element={<AdminAds />} />
                        <Route path="coins" element={<AdminCoins />} />
                        <Route path="settings" element={<AdminSettings />} />
                        <Route path="notifications" element={<AdminNotifications />} />
                        <Route path="quiz" element={<AdminQuiz />} />
                        <Route path="quiz-submissions/:id" element={<QuizSubmissions />} />
                        <Route path="festival-theme" element={<AdminFestivalTheme />} />
                        <Route path="pdf-list" element={<PDFList />} />
                        <Route path="faq" element={<AdminFAQ />} />
                        <Route path="contact-messages" element={<AdminContactMessages />} />
                      </Route>
                    </Routes>
                    </React.Suspense>
                  </BrowserRouter>
                </TooltipProvider>
              </ThemeProvider>
            </SettingsProvider>
          </BlogProvider>
        </AuthProvider>
      </QueryClientProvider>
    // </React.StrictMode>
  );
};

export default App;
