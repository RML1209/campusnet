import React, { useEffect, useState } from "react";
import API from "../api/axios";
import RefreshTwoToneIcon from "@mui/icons-material/RefreshTwoTone";
import { useNavigate } from "react-router-dom";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import { useAuth } from "../hooks/useAuth";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Avatar,
  Link,
  Box,
  Grid,
  Button,
} from "@mui/material";

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/accounts/profile/");
        setProfileData(res.data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading)
    return (
      <Typography sx={{ textAlign: "center", mt: 20 }}>
        Loading profile...
        <RefreshTwoToneIcon sx={{ fontSize: 14, ml: 1 }} />
      </Typography>
    );

  return (
    <Container maxWidth="md" sx={{ pt: 4 }}>
      <Button sx={{ mt: 4 }}>
        <Link
          onClick={() => navigate("/feed")}
          style={{
            color: "#00CED0",
            textDecoration: "none",
            fontWeight: "450",
          }}
        >
          <ArrowBackIosIcon />
        </Link>
      </Button>
      {/* Profile Header */}
      <Box sx={{ textAlign: "center", mb: 5 }}>
        <Avatar
          sx={{
            width: 120,
            height: 120,
            mx: "auto",
            bgcolor: "#00CED0",
            fontSize: "48px",
          }}
        >
          {user?.user?.username?.[0]?.toUpperCase() || "U"}
        </Avatar>
        <Typography variant="h5" sx={{ mt: 2, fontWeight: "bold" }}>
          {user?.user?.username}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {user?.user?.email}
        </Typography>
      </Box>

      {/* Profile Info */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            About me
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography>
                <strong>University:</strong>{" "}
                {profileData?.profile?.university || "Not set"}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography>
                <strong>Course:</strong>{" "}
                {profileData?.profile?.course || "Not set"}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography>
                <strong>Bio:</strong> {profileData?.profile?.bio || "No bio"}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* My Posts */}
      <Typography variant="h6" gutterBottom>
        My Posts
      </Typography>
      {profileData?.user?.posts?.length > 0 ? (
        profileData.user.posts.map((post) => (
          <Card key={post.id} sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="body1">{post.post_content}</Typography>
              {post.post_image && (
                <img
                  src={post.post_image}
                  loading="lazy"
                  decoding="async"
                  alt="post"
                  style={{
                    width: "100%",
                    height: "260px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginTop: "10px",
                  }}
                />
              )}
            </CardContent>
          </Card>
        ))
      ) : (
        <Typography color="text.secondary">
          You haven’t posted anything yet.
        </Typography>
      )}
    </Container>
  );
};

export default Profile;
