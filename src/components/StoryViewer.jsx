import React, { useEffect, useState } from 'react';
import {
  Box,
  Dialog,
  IconButton,
  Typography,
  LinearProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

const StoryViewer = ({ open, onClose, user, statuses, initialIndex = 0 }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
    }
  }, [initialIndex, open]);

  useEffect(() => {
    if (!open || !statuses?.length) return undefined;

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => {
        const next = prev + 1;
        return next < statuses.length ? next : 0;
      });
    }, 4000);

    return () => clearTimeout(timer);
  }, [open, currentIndex, statuses]);

  if (!user || !statuses?.length) {
    return null;
  }

  const currentStatus = statuses[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1 < statuses.length ? prev + 1 : 0));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 >= 0 ? prev - 1 : statuses.length - 1));
  };

  return (
    <Dialog fullScreen open={open} onClose={onClose} PaperProps={{ sx: { bgcolor: 'rgba(0,0,0,0.95)' } }}>
      <Box sx={{ position: 'relative', width: '100%', height: '100%', color: '#fff' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {user.username}
            </Typography>
            <Typography variant="caption" color="grey">
              {statuses.length} story{statuses.length > 1 ? 'ies' : 'y'}
            </Typography>
          </Box>

          <IconButton onClick={onClose} sx={{ color: '#fff' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ px: 2, pt: 1 }}>
          <LinearProgress
            variant="determinate"
            value={((currentIndex + 1) / statuses.length) * 100}
            sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.2)' }}
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100% - 120px)', px: 2, textAlign: 'center' }}>
          <Box sx={{ width: '100%', maxWidth: 700 }}>
            {currentStatus.status_image ? (
              <Box
                component="img"
                src={currentStatus.status_image}
                alt="Story image"
                loading="lazy"
                decoding="async"
                sx={{
                  width: '100%',
                  maxHeight: 520,
                  objectFit: 'contain',
                  borderRadius: 3,
                }}
              />
            ) : (
              <Box sx={{ p: 4, bgcolor: 'rgba(255,255,255,0.08)', borderRadius: 3 }}>
                <Typography variant="h5" sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
                  {currentStatus.status_text || 'No content.'}
                </Typography>
              </Box>
            )}

            {currentStatus.status_text && currentStatus.status_image && (
              <Typography variant="body2" color="grey" sx={{ mt: 2 }}>
                {currentStatus.status_text}
              </Typography>
            )}

            <Typography variant="caption" color="grey" sx={{ display: 'block', mt: 2 }}>
              {new Date(currentStatus.created_at).toLocaleString()}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ position: 'absolute', bottom: 24, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', px: 4 }}>
          <IconButton onClick={handlePrev} sx={{ color: '#fff' }}>
            <ArrowBackIosNewIcon />
          </IconButton>
          <IconButton onClick={handleNext} sx={{ color: '#fff' }}>
            <ArrowForwardIosIcon />
          </IconButton>
        </Box>
      </Box>
    </Dialog>
  );
};

export default StoryViewer;
