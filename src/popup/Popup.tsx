import React, { useState, useEffect } from 'react';
import {
  Box,
  Switch,
  Typography,
  FormControlLabel,
  Card,
  CardContent,
  Chip
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#2e7d32' },
    secondary: { main: '#ff6f00' }
  }
});

interface Settings {
  isActive: boolean;
}

const Popup: React.FC = () => {
  const [settings, setSettings] = useState<Settings>({
    isActive: false
  });

  useEffect(() => {
    loadSettings();
    
    // Refresh state every 500ms while popup is open
    const interval = setInterval(loadSettings, 500);
    
    return () => clearInterval(interval);
  }, []);

  const loadSettings = async () => {
    const result = await chrome.storage.sync.get(['isActive']);
    setSettings({
      isActive: result.isActive !== undefined ? result.isActive : true // Default to true
    });
  };

  const saveSettings = async (newSettings: Settings) => {
    await chrome.storage.sync.set(newSettings);
    setSettings(newSettings);
  };

  const handleToggle = () => {
    const newSettings = { ...settings, isActive: !settings.isActive };
    saveSettings(newSettings);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box p={3}>
        <Typography variant="h5" gutterBottom sx={{ color: 'primary.main', textAlign: 'center' }}>
          🌵 Saguaro Auto Liker
        </Typography>
        
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.isActive}
                  onChange={handleToggle}
                  color="primary"
                />
              }
              label={
                <Box display="flex" alignItems="center" gap={1} flexDirection="column">
                  <Typography variant="h6">Auto Liker</Typography>
                  <Chip 
                    label={settings.isActive ? 'RUNNING' : 'STOPPED'} 
                    color={settings.isActive ? 'success' : 'default'}
                    size="medium"
                  />
                </Box>
              }
              labelPlacement="bottom"
            />
            
            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
              {settings.isActive ? 'Automatically liking posts...' : 'Click to start auto-liking'}
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </ThemeProvider>
  );
};

export default Popup;
