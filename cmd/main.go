package main

import (
	"context"
	"log"

	"github.com/gin-gonic/gin"
	"github.com/go-redis/redis/v8"
	"github.com/username/redis-implementation/internal/cache"
	"github.com/username/redis-implementation/internal/database"
	"github.com/username/redis-implementation/internal/handler"
	"github.com/username/redis-implementation/internal/repository"
)

func main() {
	// Initialize Redis client with connection pool
	rdb := redis.NewClient(&redis.Options{
		Addr:         "localhost:6379", // Redis address
		Password:     "",               // No password
		DB:           0,                // Default DB
		PoolSize:     10,               // Connection pool size
		MinIdleConns: 5,                // Minimum idle connections
	})

	// Test Redis connection
	ctx := context.Background()
	_, err := rdb.Ping(ctx).Result()
	if err != nil {
		log.Fatalf("Failed to connect to Redis: %v", err)
	}

	// Initialize cache
	cache := cache.NewCache(rdb)

	// Initialize database repository (mock for demo)
	dbRepo := database.NewMockTaskRepository()

	// Initialize cached repository
	cachedRepo := repository.NewCachedTaskRepository(dbRepo, cache)

	// Initialize handler
	taskHandler := handler.NewTaskHandler(cachedRepo)

	// Initialize Gin router
	router := gin.Default()

	// Routes
	v1 := router.Group("/api/v1")
	{
		v1.GET("/users/:userID/tasks", taskHandler.GetUserTasks)
		v1.POST("/tasks", taskHandler.CreateTask)
		v1.PUT("/tasks/:id", taskHandler.UpdateTask)
		v1.DELETE("/tasks/:id", taskHandler.DeleteTask)
	}

	// Start server
	log.Println("Server starting on :8080")
	if err := router.Run(":8080"); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
