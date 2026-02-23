import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AptitudeTest from './pages/AptitudeTest';
import CodingChallenge from './pages/CodingChallenge';
import Results from './pages/Results';

function AppRoutes() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            {/* Public route */}
            <Route
                path="/"
                element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
            />

            {/* Protected routes */}
            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/applications"
                element={
                    <ProtectedRoute>
                        <Applications />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/aptitude/:applicationId"
                element={
                    <ProtectedRoute>
                        <AptitudeTest />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/coding/:applicationId"
                element={
                    <ProtectedRoute>
                        <CodingChallenge />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/results/:applicationId"
                element={
                    <ProtectedRoute>
                        <Results />
                    </ProtectedRoute>
                }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <Router>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </Router>
    );
}
