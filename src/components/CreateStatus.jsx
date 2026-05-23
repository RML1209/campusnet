import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  IconButton,
  Typography,
  Alert,
} from '@mui/material';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import CloseIcon from '@mui/icons-material/Close';
import API from '../api/axios';
import { useNotification } from '../components/NotificationProvider';

const CreateStatus = ({ onStatusCreated, onClose }) => {
  const { showNotification } = useNotification();

  const [text, setText] = useState('');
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

    if (!text.trim() && !image) {
      setError('Status must contain text or an image.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    if (text.trim()) formData.append('status_text', text);
    if (image) formData.append('status_image', image);

    try {
      const res = await API.post('/stories/create/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setText('');
      setImage(null);
      setPreview(null);

      if (onStatusCreated) onStatusCreated(res.data.status);

      showNotification('Status created successfully!', 'success');
      onClose();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Failed to create status. Please try again.';
      setError(msg);
      showNotification(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={6} sx={{ width: '100%', maxWidth: 500, p: 3, borderRadius: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6" fontWeight="bold">
          Create story
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder="Share a status message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Button
          variant="outlined"
          component="label"
          startIcon={<PhotoLibraryIcon />}
          fullWidth
        >
          Add image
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
                borderRadius: 10,
              }}
            />
            <IconButton
              size="small"
              onClick={() => {
                setImage(null);
                setPreview(null);
              }}
              sx={{ position: 'absolute', top: 8, right: 8 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Your status will expire automatically after 24 hours.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
          <Button fullWidth onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading || (!text.trim() && !image)}
          >
            {loading ? 'Posting...' : 'Create story'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default CreateStatus;
