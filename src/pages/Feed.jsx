import React, { useEffect, useMemo, useState, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Avatar,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import CommentIcon from "@mui/icons-material/Comment";
import { useNotification } from "../components/NotificationProvider";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import PowerSettingsNewOutlinedIcon from "@mui/icons-material/PowerSettingsNewOutlined";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import PersonIcon from "@mui/icons-material/Person";
import CloseIcon from "@mui/icons-material/Close";
import ReplyIcon from "@mui/icons-material/Reply";

import API from "../api/axios";
import { useAuth } from "../hooks/useAuth";
const CreatePost = lazy(() => import("../components/CreatePost"));
const CreateStatus = lazy(() => import("../components/CreateStatus"));
const StoryViewer = lazy(() => import("../components/StoryViewer"));

const Feed = ({ darkMode, setDarkMode }) => {
  const [feedData, setFeedData] = useState({ statuses: [], posts: [] });
  const [loading, setLoading] = useState(true);
  const [navValue, setNavValue] = useState(0);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateStatus, setShowCreateStatus] = useState(false);
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [selectedStatusIndex, setSelectedStatusIndex] = useState(0);

  // Comments Modal States
  const [showComments, setShowComments] = useState(false);
  const [currentPostId, setCurrentPostId] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [replyTo, setReplyTo] = useState(null);

  const { logout } = useAuth();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const fetchFeed = async () => {
    try {
      const res = await API.get("/posts/feed/");
      setFeedData(res.data);
    } catch (err) {
      console.error("Failed to fetch feed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadFeed = async () => {
      await fetchFeed();
    };

    loadFeed();
  }, []);

  const handlePostCreated = (newPost) => {
    setFeedData((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
    setShowCreatePost(false);
  };

  const handleStatusCreated = (newStatus) => {
    setFeedData((prev) => ({
      ...prev,
      statuses: [newStatus, ...prev.statuses],
    }));
    setShowCreateStatus(false);
  };

  const storyGroups = useMemo(() => {
    const groups = {};
    feedData.statuses.forEach((status) => {
      const userId = status.user?.id;
      if (!userId) return;
      if (!groups[userId]) {
        groups[userId] = {
          user: status.user,
          statuses: [],
        };
      }
      groups[userId].statuses.push(status);
    });
    return Object.values(groups).map((group) => ({
      ...group,
      statuses: group.statuses.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      ),
    }));
  }, [feedData.statuses]);

  const openStoryViewer = (groupIndex) => {
    const group = storyGroups[groupIndex];
    if (!group) return;
    setSelectedStory(group);
    setSelectedStatusIndex(0);
    setStoryViewerOpen(true);
  };

  const closeStoryViewer = () => {
    setStoryViewerOpen(false);
    setSelectedStatusIndex(0);
    setSelectedStory(null);
  };

  const handleLike = async (postId) => {
    try {
      await API.post(`/posts/${postId}/like/`);
      fetchFeed();
    } catch (err) {
      console.error("Like failed:", err);
    }
  };

  // Fetch Comments
  const openComments = async (postId) => {
    setCurrentPostId(postId);
    setShowComments(true);
    setReplyTo(null);
    setLoadingComments(true);

    try {
      const res = await API.get(`/posts/${postId}/comments/`);
      setComments(res.data || []);
    } catch (err) {
      console.error("Failed to load comments:", err);
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  // const handleAddComment = async () => {
  //   if (!newComment.trim() || !currentPostId) return;

  //   try {
  //     const payload = { comment_text: newComment };
  //     if (replyTo) payload.parent_id = replyTo;

  //     await API.post(`/posts/${currentPostId}/comment/`, payload);

  //     setNewComment("");
  //     setReplyTo(null);
  //     openComments(currentPostId); // Refresh comments list
  //     fetchFeed(); // Update count on feed
  //   } catch (err) {
  //     console.error("Failed to add comment:", err);
  //     alert("Failed to add a comments. Please try again.");
  //   }
  // };
  const handleAddComment = async () => {
    if (!newComment.trim() || !currentPostId) return;

    try {
      const payload = { comment_text: newComment };
      if (replyTo) payload.parent_id = replyTo;

      await API.post(`/posts/${currentPostId}/comment/`, payload);

      setNewComment("");
      setReplyTo(null);

      // refresh data
      openComments(currentPostId);
      fetchFeed();

      // ✅ SUCCESS NOTIFICATION
      showNotification("Comment added successfully!", "success");
    } catch (err) {
      console.error("Failed to add comment:", err);

      const msg =
        err.response?.data?.message ||
        "Failed to add comment. Please try again.";

      // ❌ ERROR NOTIFICATION
      showNotification(msg, "error");
    }
  };

  const handleReply = (commentId, username) => {
    setReplyTo(commentId);
    setNewComment(`@${username} `);
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ pb: 10 }}>
      {/* Top Bar */}
      <Box
        sx={{
          display: "flex",
          width: "100%",
          justifyContent: "space-between",
          alignItems: "center",
          left: 0,
          py: 2,
          background: "rgba(255, 255, 255, 0.08)", // light glass base
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          top: 0,

          position: "sticky",

          color: "#008B8B",
          zIndex: 1000,
          px: 2,

          fontFamily: "'Smooch Sans', sans-serif",
          fontWeight: 600,
        }}
      >
        {/* ✅ Logo section (top-left) */}
        <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
          <img
            src="/campusNet_name_logo1.png"
            alt="Website Logo"
            style={{ width: 100, height: 60, marginRight: 1 }}
          />
        </Box>
        <Box>
          <IconButton onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? (
              <LightModeIcon sx={{ color: "white" }} />
            ) : (
              <DarkModeIcon sx={{ color: "black" }} />
            )}
          </IconButton>
          <IconButton onClick={logout} sx={{ color: "#d32f2f" }}>
            <PowerSettingsNewOutlinedIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Statuses Bar */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Stories</Typography>
        <Button
          color="primary"
          size="small"
          onClick={() => setShowCreateStatus(true)}
          startIcon={<AddCircleIcon />}
          sx={{ textTransform: 'none' }}
        >
          Add story
        </Button>
      </Box>

      {storyGroups.length > 0 ? (
        <Box sx={{ mb: 3, overflowX: "auto", whiteSpace: "nowrap", pb: 1 }}>
          {storyGroups.map((group, index) => (
            <Box
              key={group.user.id || index}
              onClick={() => openStoryViewer(index)}
              sx={{
                display: "inline-block",
                mr: 2,
                textAlign: "center",
                cursor: "pointer",
              }}
            >-
              <Avatar
                src={group.statuses[0]?.status_image}
                imgProps={{ loading: 'lazy', decoding: 'async' }}
                sx={{ width: 70, height: 70, border: "3px solid #42B72A" }}
              />
              <Typography variant="caption" display="block">
                {group.user?.username}
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary">
                {group.statuses.length} story{group.statuses.length > 1 ? 'ies' : 'y'}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ mb: 3, p: 2, borderRadius: 2, bgcolor: 'background.paper', boxShadow: 1 }}>
          <Typography variant="body2" color="text.secondary">
            No active stories yet. Share a status and it will appear here for 24 hours.
          </Typography>
        </Box>
      )}

      {/* Posts Feed */}
      {feedData.posts.map((post) => (
        <Card key={post.id} sx={{ mb: 0.5, borderRadius: 1 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <Avatar
                src={post.user?.profile?.profile_picture}
                imgProps={{ loading: 'lazy', decoding: 'async' }}
                sx={{ color: "#fff" }}
              />
              <Box sx={{ ml: 0.5 }}>
                <Typography
                  fontWeight="bold"
                  sx={{ color: "grey", fontWeight: 500, fontSize: 11 }}
                >
                  {post.user?.username}
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: 10 }}>
                  {new Date(post.created_at).toLocaleString()}
                </Typography>
              </Box>
            </Box>

            <Typography
              variant="body1"
              sx={{ mb: 1, fontWeight: 400, fontSize: 12 }}
            >
              {post.post_content}
            </Typography>

            {post.post_image && (
              <CardMedia
                component="img"
                image={post.post_image}
                alt="Post"
                loading="lazy"
                height={280}
                sx={{
                  borderRadius: 0.3,
                  width: '100%',
                  maxHeight: 440,
                  objectFit: 'cover',
                }}
              />
            )}
          </CardContent>

          <Box sx={{ display: "flex", px: 1, borderTop: "1px solid #eee" }}>
            <IconButton
              onClick={() => handleLike(post.id)}
              color={post.is_liked ? "error" : "default"}
            >
              <FavoriteIcon sx={{ fontSize: 18 }} />
              <Typography variant="caption" sx={{ ml: 0.5 }}>
                {post.likes_count}
              </Typography>
            </IconButton>

            <IconButton onClick={() => openComments(post.id)}>
              <CommentIcon sx={{ fontSize: 18 }} />
              <Typography variant="caption" sx={{ ml: 0.5 }}>
                {post.comments_count}
              </Typography>
            </IconButton>
          </Box>
        </Card>
      ))}

      {/* Bottom Navigation */}
      <Paper
        sx={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 20 }}
        elevation={3}
      >
        <BottomNavigation
          value={navValue}
          onChange={(e, newValue) => {
            setNavValue(newValue);
            if (newValue === 0) navigate("/feed");
            if (newValue === 3) navigate("/profile");
            if (newValue === 2) setShowCreatePost(true);
          }}
          showLabels
        >
          <BottomNavigationAction
            label="Home"
            icon={<HomeIcon sx={{ color: "#00acc1" }} />}
          />
          <BottomNavigationAction label="Search" icon={<SearchIcon />} />
          <BottomNavigationAction
            label="Post"
            icon={<AddCircleIcon sx={{ color: "#42B72A", fontSize: 38 }} />}
          />
          <BottomNavigationAction label="Profile" icon={<PersonIcon />} />
        </BottomNavigation>
      </Paper>

      {/* Create Post Modal */}
      {showCreatePost && (
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
              <CircularProgress />
            </Box>
          }
        >
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              bgcolor: "rgba(0,0,0,0.7)",
              zIndex: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 2,
            }}
          >
            <CreatePost
              onPostCreated={handlePostCreated}
              onClose={() => setShowCreatePost(false)}
            />
          </Box>
        </Suspense>
      )}

      {/* Create Status Modal */}
      {showCreateStatus && (
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
              <CircularProgress />
            </Box>
          }
        >
          <Box
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              bgcolor: "rgba(0,0,0,0.7)",
              zIndex: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              p: 2,
            }}
          >
            <CreateStatus
              onStatusCreated={handleStatusCreated}
              onClose={() => setShowCreateStatus(false)}
            />
          </Box>
        </Suspense>
      )}

      {/* Story Viewer */}
      {selectedStory && (
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
              <CircularProgress />
            </Box>
          }
        >
          <StoryViewer
            open={storyViewerOpen}
            onClose={closeStoryViewer}
            user={selectedStory.user}
            statuses={selectedStory.statuses}
            initialIndex={selectedStatusIndex}
          />
        </Suspense>
      )}

      {/* Comments Modal */}
      <Dialog
        open={showComments}
        onClose={() => setShowComments(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {comments.length} Comments
          <IconButton onClick={() => setShowComments(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pb: 8 }}>
          {loadingComments ? (
            <Box sx={{ textAlign: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : comments.length === 0 ? (
            <Typography align="center" sx={{ py: 6, color: "gray" }}>
              There are no comments yet. Be the first to write
            </Typography>
          ) : (
            <List>
              {comments.map((comment) => (
                <React.Fragment key={comment.id}>
                  <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar src={comment.user?.profile_picture} />
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <strong>{comment.user?.username}</strong>
                          <IconButton
                            size="small"
                            onClick={() =>
                              handleReply(comment.id, comment.user?.username)
                            }
                          >
                            <ReplyIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      }
                      secondary={
                        <>
                          {comment.comment_text}
                          <br />
                          <small style={{ color: "#666" }}>
                            {new Date(comment.created_at).toLocaleString()}
                          </small>
                        </>
                      }
                    />
                  </ListItem>
                  <Divider variant="inset" component="li" />
                </React.Fragment>
              ))}
            </List>
          )}

          {replyTo && (
            <Typography
              variant="caption"
              color="primary"
              sx={{ mb: 1, display: "block" }}
            >
              Reply comment...
            </Typography>
          )}

          <Box
            sx={{
              position: "sticky",
              bottom: 0,
              borderRadius: 2,
              bgcolor: "background.paper",
              borderTop: "1px solid #ddd",
              py: 2,
              px: 1,
              display: "flex",
              gap: 1,
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder={replyTo ? "Reply now..." : "Write a comment..."}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAddComment()}
            />
            <Button
              variant="outlined"
              sx={{ background: "#00acc1" }}
              onClick={handleAddComment}
              disabled={!newComment.trim()}
            >
              <SendRoundedIcon sx={{ fontWeight: "bold", color: "#eee" }} />
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default Feed;
