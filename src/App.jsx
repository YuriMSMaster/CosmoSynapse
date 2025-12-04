
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Toaster } from '@/components/ui/toaster';
import AuthProvider from '@/contexts/AuthContext';
import { AppProvider } from '@/contexts/AppContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import NoteCreation from '@/pages/NoteCreation';
import MindMap from '@/pages/MindMap';
import StudyReview from '@/pages/StudyReview';
import Settings from '@/pages/Settings';
import ReportGenerator from '@/pages/ReportGenerator';
import SearchNotes from '@/pages/SearchNotes';
import Flashcards from '@/pages/Flashcards';
import Achievements from '@/pages/Achievements';
import Analytics from '@/pages/Analytics';
import PublicNote from '@/pages/PublicNote';

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Helmet>
          <title>CosmoSynapse ⚡✨</title>
          <meta name="description" content="Plataforma de aprendizagem cósmica" />
        </Helmet>
        <Router>
          <div className="min-h-screen bg-main text-main transition-colors duration-300">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/share/:id" element={<PublicNote />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/notes/new" element={<ProtectedRoute><NoteCreation /></ProtectedRoute>} />
              <Route path="/search" element={<ProtectedRoute><SearchNotes /></ProtectedRoute>} />
              <Route path="/flashcards" element={<ProtectedRoute><Flashcards /></ProtectedRoute>} />
              <Route path="/achievements" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
              <Route path="/mindmap" element={<ProtectedRoute><MindMap /></ProtectedRoute>} />
              <Route path="/review" element={<ProtectedRoute><StudyReview /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><ReportGenerator /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            <Toaster />
          </div>
        </Router>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
