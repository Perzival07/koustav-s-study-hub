import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import AdminCreateUser from "./pages/AdminCreateUser.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import CreateBatch from "./pages/CreateBatch.tsx";
import BatchDetail from "./pages/BatchDetail.tsx";
import ManageStudents from "./pages/ManageStudents.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create-batch"
                element={
                  <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                    <CreateBatch />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/batch/:id"
                element={
                  <ProtectedRoute>
                    <BatchDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/batch/:id/manage-students"
                element={
                  <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                    <ManageStudents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCreateUser />
                  </ProtectedRoute>
                }
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
