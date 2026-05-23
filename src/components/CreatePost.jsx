import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  IconButton,
  Typography,
  Alert
} from '@mui/material';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import CloseIcon from '@mui/icons-material/Close';
import API from '../api/axios';
import { useNotification } from '../components/NotificationProvider';

const CreatePost = ({ onPostCreated, onClose }) => {
  const { showNotification } = useNotification();

  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() && !image) {
      setError("Post must contain text or an image.");
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    if (content.trim()) formData.append('post_content', content);
    if (image) formData.append('post_image', image);

    try {
      const res = await API.post('/posts/create/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setContent('');
      setImage(null);
      setPreview(null);

      if (onPostCreated) onPostCreated(res.data.post);

      // ✅ GLOBAL SUCCESS NOTIFICATION
      showNotification('Post created successfully!', 'success');

      onClose();

    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Failed to create post. Please try again.";

      setError(msg);

      // ❌ GLOBAL ERROR NOTIFICATION
      showNotification(msg, 'error');

    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={6} sx={{ width: '100%', maxWidth: 500, p: 3, borderRadius: 4 }}>
      
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" fontWeight="bold">
          Create new post
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder="Write a description..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Button
          variant="outlined"
          component="label"
          startIcon={<PhotoLibraryIcon />}
          fullWidth
        >
          Add picture
          <input
            type="file"
            hidden
            accept="image/*"
            onChange={handleImageChange}
          />
        </Button>

        {preview && (
          <Box sx={{ mt: 2, position: 'relative' }}>
            <img
              src={preview}
              loading="lazy"
              decoding="async"
              alt="preview"
              style={{
                width: '100%',
                maxHeight: 200,
                objectFit: 'contain',
                borderRadius: 10
              }}
            />
            <IconButton
              size="small"
              onClick={() => { setImage(null); setPreview(null); }}
              sx={{ position: 'absolute', top: 8, right: 8 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
          <Button fullWidth onClick={onClose} disabled={loading}>
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading || (!content.trim() && !image)}
          >
            {loading ? 'Posting...' : 'Create post'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default CreatePost;