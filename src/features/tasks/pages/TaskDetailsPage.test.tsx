import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TaskDetailsPage } from './TaskDetailsPage';
import { TaskInterface } from '../types';

const mockGetTask = vi.fn();
const mockNavigate = vi.fn();

// Mock the TaskService
vi.mock('../api', () => ({
  TaskService: class {
    getTask = mockGetTask;
  },
}));

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
    useNavigate: () => mockNavigate,
  };
});

const mockTask: TaskInterface = {
  id: '1',
  title: 'Test Task',
  description: 'Test Description',
  status: 'todo',
  priority: 'normal',
  deadline: '2024-12-31',
  typeTask: 'Task',
  createdAt: '2024-01-01T00:00:00.000Z',
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('TaskDetailsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display loading state initially', () => {
    mockGetTask.mockImplementation(() => new Promise(() => {})); // Never resolves

    renderWithRouter(<TaskDetailsPage />);

    expect(screen.getByText('Завантаження...')).toBeInTheDocument();
  });

  it('should display task details correctly with all required fields', async () => {
    mockGetTask.mockResolvedValue(mockTask);

    renderWithRouter(<TaskDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('Test Task')).toBeInTheDocument();
    });

    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('Task')).toBeInTheDocument();
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('Нормальний')).toBeInTheDocument();
  });

  it('should display error message when task is not found', async () => {
    mockGetTask.mockResolvedValue(null);

    renderWithRouter(<TaskDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('Завдання не знайдено')).toBeInTheDocument();
    });

    expect(screen.getByText('Назад до списку')).toBeInTheDocument();
  });

  it('should display error message when there is an error loading task', async () => {
    const errorMessage = 'Помилка завантаження';
    mockGetTask.mockRejectedValue(new Error(errorMessage));

    renderWithRouter(<TaskDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('should handle task without description', async () => {
    const taskWithoutDescription = { ...mockTask, description: undefined };
    mockGetTask.mockResolvedValue(taskWithoutDescription);

    renderWithRouter(<TaskDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('Test Task')).toBeInTheDocument();
    });

    expect(screen.queryByText('Test Description')).not.toBeInTheDocument();
  });

  it('should display back button', async () => {
    mockGetTask.mockResolvedValue(mockTask);

    renderWithRouter(<TaskDetailsPage />);

    await waitFor(() => {
      const backButton = screen.getByText('← Назад');
      expect(backButton).toBeInTheDocument();
      expect(backButton.closest('a')).toHaveAttribute('href', '/tasks');
    });
  });

  it('should format dates correctly', async () => {
    mockGetTask.mockResolvedValue(mockTask);

    renderWithRouter(<TaskDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText(/31\.12\.24/)).toBeInTheDocument();
    });
  });
});
