package repositories

import (
	"database/sql"
	"taskapi/models"
)

type MySQLTaskRepository interface {
	Create(task *models.Task) error
	Update(task *models.Task) error
	Delete(id string) error
}

type mysqlTaskRepository struct {
	db *sql.DB
}

func NewMySQLTaskRepository(db *sql.DB) MySQLTaskRepository {
	return &mysqlTaskRepository{db: db}
}

func (r *mysqlTaskRepository) Create(task *models.Task) error {
	query := `INSERT INTO tasks (id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
	_, err := r.db.Exec(query, task.ID, task.Title, task.Description, task.Status, task.CreatedAt, task.UpdatedAt)
	return err
}

func (r *mysqlTaskRepository) Update(task *models.Task) error {
	query := `UPDATE tasks SET title=?, description=?, status=?, updated_at=? WHERE id=?`
	_, err := r.db.Exec(query, task.Title, task.Description, task.Status, task.UpdatedAt, task.ID)
	return err
}

func (r *mysqlTaskRepository) Delete(id string) error {
	query := `DELETE FROM tasks WHERE id=?`
	_, err := r.db.Exec(query, id)
	return err
}
