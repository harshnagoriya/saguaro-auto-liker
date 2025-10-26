import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Popup from '../Popup';

// Mock chrome API
const mockChrome = {
  storage: {
    sync: {
      get: jest.fn().mockResolvedValue({ isActive: true }),
      set: jest.fn().mockResolvedValue(undefined)
    }
  }
};

(global as any).chrome = mockChrome;

describe('Popup Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders popup title', async () => {
    render(<Popup />);
    expect(screen.getByText('🌵 Saguaro Auto Liker')).toBeInTheDocument();
  });

  test('renders toggle switch', async () => {
    render(<Popup />);
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  test('loads initial state from storage', async () => {
    render(<Popup />);
    
    await waitFor(() => {
      expect(mockChrome.storage.sync.get).toHaveBeenCalledWith(['isActive']);
    });
  });

  test('toggle switch saves to storage', async () => {
    render(<Popup />);
    
    await waitFor(() => {
      expect(screen.getByText('RUNNING')).toBeInTheDocument();
    });
    
    const toggle = screen.getByRole('checkbox');
    fireEvent.click(toggle);
    
    await waitFor(() => {
      expect(mockChrome.storage.sync.set).toHaveBeenCalledWith({ isActive: false });
    });
  });

  test('displays correct status messages', async () => {
    render(<Popup />);
    
    await waitFor(() => {
      expect(screen.getByText('Automatically liking posts...')).toBeInTheDocument();
    });
  });
});
