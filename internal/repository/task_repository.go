package repository

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/username/redis-implementation/internal/cache"
	"github.com/username/redis-implementation/internal/database"
	"github.com/username/redis-implementation/internal/models"
)

// CachedTaskRepository wraps database operations with caching
type CachedTaskRepository struct {
	db    database.TaskRepository
	cache *cache.Cache
}

// NewCachedTaskRepository creates a new cached repository
func NewCachedTaskRepository(db database.TaskRepository, cache *cache.Cache) *CachedTaskRepository {
	return &CachedTaskRepository{
		db:    db,
		cache: cache,
	}
}

// GetUserTasks retrieves user tasks with caching
func (r *CachedTaskRepository) GetUserTasks(ctx context.Context, userID int) ([]models.Task, error) {
	key := fmt.Sprintf("user:%d:tasks", userID)

	var tasks []models.Task
	err := r.cache.Get(ctx, key, &tasks)
	if err == nil {
		// Cache hit
		return tasks, nil
	}

	// Cache miss - get from DB
	tasks, err = r.db.GetUserTasks(ctx, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get tasks from database: %w", err)
	}

	// Store to cache with 5 minutes TTL
	err = r.cache.Set(ctx, key, tasks, 5*time.Minute)
	if err != nil {
		// Log error but don't fail the operation
		log.Printf("Failed to cache user tasks for user %d: %v", userID, err)
	}

	return tasks, nil
}

// CreateTask creates a new task and invalidates cache
func (r *CachedTaskRepository) CreateTask(ctx context.Context, task *models.Task) error {
	err := r.db.CreateTask(ctx, task)
	if err != nil {
		return fmt.Errorf("failed to create task: %w", err)
	}

	// Invalidate cache for the user
	key := fmt.Sprintf("user:%d:tasks", task.UserID)
	err = r.cache.Delete(ctx, key)
	if err != nil {
		log.Printf("Failed to invalidate cache for user %d: %v", task.UserID, err)
	}

	return nil
}

// UpdateTask updates a task and invalidates cache
func (r *CachedTaskRepository) UpdateTask(ctx context.Context, task *models.Task) error {
	err := r.db.UpdateTask(ctx, task)
	if err != nil {
		return fmt.Errorf("failed to update task: %w", err)
	}

	// Invalidate cache for the user
	key := fmt.Sprintf("user:%d:tasks", task.UserID)
	err = r.cache.Delete(ctx, key)
	if err != nil {
		log.Printf("Failed to invalidate cache for user %d: %v", task.UserID, err)
	}

	return nil
}

// DeleteTask deletes a task and invalidates cache
func (r *CachedTaskRepository) DeleteTask(ctx context.Context, id int, userID int) error {
	err := r.db.DeleteTask(ctx, id)
	if err != nil {
		return fmt.Errorf("failed to delete task: %w", err)
	}

	// Invalidate cache for the user
	key := fmt.Sprintf("user:%d:tasks", userID)
	err = r.cache.Delete(ctx, key)
	if err != nil {
		log.Printf("Failed to invalidate cache for user %d: %v", userID, err)
	}

	return nil
}