package database

import (
	"context"
	"fmt"

	"github.com/username/redis-implementation/internal/models"
)

// TaskRepository defines the interface for task data operations
type TaskRepository interface {
	GetUserTasks(ctx context.Context, userID int) ([]models.Task, error)
	CreateTask(ctx context.Context, task *models.Task) error
	UpdateTask(ctx context.Context, task *models.Task) error
	DeleteTask(ctx context.Context, id int) error
}

// MockTaskRepository is a mock implementation for demonstration
type MockTaskRepository struct {
	tasks map[int][]models.Task
}

// NewMockTaskRepository creates a new mock repository
func NewMockTaskRepository() *MockTaskRepository {
	return &MockTaskRepository{
		tasks: make(map[int][]models.Task),
	}
}

// GetUserTasks retrieves tasks for a specific user
func (r *MockTaskRepository) GetUserTasks(ctx context.Context, userID int) ([]models.Task, error) {
	tasks, exists := r.tasks[userID]
	if !exists {
		return []models.Task{}, nil
	}
	return tasks, nil
}

// CreateTask creates a new task (mock implementation)
func (r *MockTaskRepository) CreateTask(ctx context.Context, task *models.Task) error {
	if r.tasks[task.UserID] == nil {
		r.tasks[task.UserID] = []models.Task{}
	}
	r.tasks[task.UserID] = append(r.tasks[task.UserID], *task)
	return nil
}

// UpdateTask updates a task (mock implementation)
func (r *MockTaskRepository) UpdateTask(ctx context.Context, task *models.Task) error {
	tasks := r.tasks[task.UserID]
	for i, t := range tasks {
		if t.ID == task.ID {
			r.tasks[task.UserID][i] = *task
			return nil
		}
	}
	return fmt.Errorf("task not found")
}

// DeleteTask deletes a task (mock implementation)
func (r *MockTaskRepository) DeleteTask(ctx context.Context, id int) error {
	for userID, tasks := range r.tasks {
		for i, task := range tasks {
			if task.ID == id {
				r.tasks[userID] = append(tasks[:i], tasks[i+1:]...)
				return nil
			}
		}
	}
	return fmt.Errorf("task not found")
}