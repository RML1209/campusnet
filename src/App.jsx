import React, { useState, useMemo, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, CircularProgress } from '@mui/material';
import { AuthProvider } from './context/AuthContext';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
import Feed from './pages/Feed';
const Profile = lazy(() => import('./pages/Profile'));
import ProtectedRoute from './components/ProtectedRoute';

// ✅ IMPORT NOTIFICATION PROVIDER
import NotificationProvider from './components/NotificationProvider';

const App = () => {
  const [darkMode, setDarkMode] = useState(false);

  const theme = useMemo(() => createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#4267B2' },
      secondary: { main: '#42B72A' },
      background: {
        default: darkMode ? '#121212' : '#f0f2f5',
      },
    },
    typography: {
      fontFamily: 'Segoe UI, Arial, sans-serif',
    },
    shape: {
      borderRadius: 12,
    },
  }), [darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <AuthProvider>

        {/* ✅ GLOBAL NOTIFICATIONS WRAPPER */}
        <NotificationProvider>
          <Suspense
            fallback={
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '100vh',
                }}
              >
                <CircularProgress />
              </Box>
            }
          >
            <Router>
              <Routes>

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route
                  path="/feed"
                  element={
                    <ProtectedRoute>
                      <Feed darkMode={darkMode} setDarkMode={setDarkMode} />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                <Route path="/" element={<Navigate to="/login" replace />} />

              </Routes>
            </Router>
          </Suspense>
        </NotificationProvider>

      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;