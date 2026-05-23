import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import RefreshTwoToneIcon from '@mui/icons-material/RefreshTwoTone';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link,
  Alert
} from '@mui/material';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(username, password);

    if (result.success) {
      navigate('/feed');
    } else {
      setError(result.message || 'Login imeshindikana. Jaribu tena.');
    }

    setLoading(false);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 14 }}>

     

      <Paper elevation={6} sx={{ px: 3, py: 8, borderRadius: 1 }}>

         {/* ✅ Logo section (top-left) */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <img
          src="/campusNet_name_logo1.png"
          alt="Website Logo"
          style={{ width: 100, height: 60, marginRight: 1 }}
        />
        
      </Box>
        <Typography
          variant="h6"
          align="center"
          gutterBottom
          sx={{ fontWeight: 'bold', color: '#00CED0' }}
        >
          Fill the form to Login
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              mt: 2,
              py: 1,
              background: "#00CED0",
              fontSize: '0.8rem',
              fontWeight: '400'
            }}
          >
            {loading ? (
              <>
                <Typography sx={{ color: "green", fontSize: 12 }}>
                  Please wait...
                </Typography>
                <RefreshTwoToneIcon sx={{ fontSize: 14, ml: 1, color: "green" }} />
              </>
            ) : (
              <>
                login
                <LockOpenIcon sx={{ fontSize: 14, ml: 1 }} />
              </>
            )}
          </Button>
        </Box>

        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <Typography>
            Don't have account?{" "}
            <Link
              onClick={() => navigate('/register')}
              style={{
                color: "green",
                textDecoration: "none",
                fontWeight: "450",
                cursor: "pointer"
              }}
            >
              Register now
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;