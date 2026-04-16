package services

import (
	"context"
	"fmt"
	"log"
	"taskapi/models"
	"taskapi/repositories"
	"time"

	"github.com/google/uuid"
)

type TaskService interface {
	CreateTask(ctx context.Context, title, description, status string) (*models.Task, error)
	GetAllTasks(ctx context.Context) ([]models.Task, error)
	GetTaskByID(ctx context.Context, id string) (*models.Task, error)
	UpdateTask(ctx context.Context, id, title, description, status string) (*models.Task, error)
	DeleteTask(ctx context.Context, id string) error
}

type taskService struct {
	mysqlRepo repositories.MySQLTaskRepository
	mongoRepo repositories.MongoTaskRepository
}

func NewTaskService(mysqlRepo repositories.MySQLTaskRepository, mongoRepo repositories.MongoTaskRepository) TaskService {
	return &taskService{
		mysqlRepo: mysqlRepo,
		mongoRepo: mongoRepo,
	}
}

// ARCHITECTURE DECISION: Dual-Write Implementation Logic
// Service ini menjadi "Coordinator" untuk perulangan insert/update. Tangani err jika salah satu gagal.
func (s *taskService) CreateTask(ctx context.Context, title, description, status string) (*models.Task, error) {
	if status == "" {
		status = "pending"
	}

	task := &models.Task{
		ID:          uuid.New().String(), // Generate UID yang universal agar formatnya seragam
		Title:       title,
		Description: description,
		Status:      status,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	// Langkah 1: Write to Relational DB (MySQL) secara transaksional
	if err := s.mysqlRepo.Create(task); err != nil {
		return nil, fmt.Errorf("failed to write to relational system: %v", err)
	}

	// Langkah 2: Sync to Document DB (MongoDB)
	if err := s.mongoRepo.Create(ctx, task); err != nil {
		// DECISION: Peringatan Logging. Dalam skala besar, bisa dikirim ke antrian retry (contoh: RabbitMQ).
		log.Printf("ERROR Dual-Write (Create): Data saved in MySQL but failed to replicate to MongoDB. ID: %s, Err: %v\n", task.ID, err)
		return nil, fmt.Errorf("partially failed (saved in SQL but not NoSQL): %w", err)
	}

	return task, nil
}

func (s *taskService) GetAllTasks(ctx context.Context) ([]models.Task, error) {
	// EXCLUSIVE READ: Kita sama sekali menghiraukan relasional SQL di sini. Bypass menuju pembacaan fleksibel Mongo.
	return s.mongoRepo.GetAll(ctx)
}

func (s *taskService) GetTaskByID(ctx context.Context, id string) (*models.Task, error) {
	return s.mongoRepo.GetByID(ctx, id)
}

func (s *taskService) UpdateTask(ctx context.Context, id, title, description, status string) (*models.Task, error) {
	// Tarik data referensi. Tetap pakai layer baca MongoDB.
	task, err := s.mongoRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if task == nil {
		return nil, fmt.Errorf("task with id %s not found", id)
	}

	task.Title = title
	task.Description = description
	task.Status = status
	task.UpdatedAt = time.Now()

	// Langkah 1: Eksekusi Update SQL (MySQL)
	if err := s.mysqlRepo.Update(task); err != nil {
		return nil, fmt.Errorf("failed to update relational SQL: %v", err)
	}

	// Langkah 2: Replikasi Update NoSQL (MongoDB)
	if err := s.mongoRepo.Update(ctx, task); err != nil {
		log.Printf("ERROR Dual-Write (Update): Data updated in MySQL but failed to replicate to MongoDB. ID: %s, Err: %v\n", task.ID, err)
		return nil, fmt.Errorf("partially failed update: %w", err)
	}

	return task, nil
}

func (s *taskService) DeleteTask(ctx context.Context, id string) error {
	task, err := s.mongoRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}
	if task == nil {
		return fmt.Errorf("task with id %s not found", id)
	}

	// Langkah 1: Delete SQL baris (MySQL)
	if err := s.mysqlRepo.Delete(id); err != nil {
		return fmt.Errorf("failed to delete from relational database: %v", err)
	}

	// Langkah 2: Hapus Dokumen rujukan (MongoDB)
	if err := s.mongoRepo.Delete(ctx, id); err != nil {
		log.Printf("ERROR Dual-Write (Delete): Data deleted in MySQL but failed to replicate to MongoDB. ID: %s, Err: %v\n", id, err)
		return fmt.Errorf("partially failed delete: %w", err)
	}

	return nil
}
