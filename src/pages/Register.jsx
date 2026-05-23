import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import RefreshTwoToneIcon from "@mui/icons-material/RefreshTwoTone";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Link,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid,
} from "@mui/material";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (formData.password !== formData.confirm_password) {
      setError("Neno la siri halilingani");
      setLoading(false);
      return;
    }

    const result = await register(formData);

    if (result.success) {
      alert(result.message);
      navigate("/login");
    } else {
      setError(result.message || "Usajili umeshindikana");
    }

    setLoading(false);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 14,mb:10 }}>
      <Paper elevation={6} sx={{ px: 3,py:6, borderRadius: 1 }}>

 {/* ✅ Logo section (top-left) */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <img
          src="/campusNet_name_logo1.png"
          alt="Website Logo"
          style={{ width: 100, height: 60, marginRight: 1 ,mb:0}}
        />
        
      </Box>

        <Typography
          variant="h6"
          align="center"
          gutterBottom
          color="primary"
          sx={{ fontWeight: "bold", color: "#00CED0",mb:3 }}
        >
          Fill the form to register
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <TextField
              fullWidth
              label="Enter your Username"
              name="username"
              variant="outlined"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <TextField
              fullWidth
              label="Enter your Email"
              name="email"
              type="email"
              variant="outlined"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <TextField
              fullWidth
              label="Enter your Password"
              name="password"
              type="password"
              variant="outlined"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <TextField
              fullWidth
              label="Confirm your Password"
              name="confirm_password"
              type="password"
              variant="outlined"
              value={formData.confirm_password}
              onChange={handleChange}
              required
            />
          </Grid>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="secondary"
            size="large"
            disabled={loading}
            sx={{
              mt: 3,
              py: 1,
              color: "white",
              fontSize: "0.8rem",
              fontWeight: "bold",
              backgroundColor: "#22C55E",
            }}
          >
            {loading ? "Please Wait...." : "Register"}
            {loading ? (
              <RefreshTwoToneIcon
                sx={{ fontSize: 14, ml: 1, color: "green" }}
              />
            ) : (
              <PersonAddAlt1OutlinedIcon sx={{ fontSize: 15, ml: 1.3 }} />
            )}
          </Button>
        </Box>

        <Box sx={{ textAlign: "center", mt: 2 }}>
          <Typography>
            Have an account ?{" "}
            <Link
              onClick={() => navigate("/login")}
              style={{
                color: "#008B8B",
                textDecoration: "none",
                fontWeight: "600",
              }}
            >
              Login now
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;
