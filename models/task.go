package models

import (
	"time"
)

// Task merepresentasikan entitas tugas yang akan disimpan pada MongoDB (sebagai dokumen) dan MySQL (sebagai baris tabel).
// ID diseragamkan dengan tipe string (akan diisi dengan UUID) demi kompatibilitas yang universal.
type Task struct {
	ID          string    `json:"id" bson:"_id" db:"id"`
	Title       string    `json:"title" bson:"title" db:"title"`
	Description string    `json:"description" bson:"description" db:"description"`
	Status      string    `json:"status" bson:"status" db:"status"` // Misal: pending, in_progress, completed
	CreatedAt   time.Time `json:"created_at" bson:"created_at" db:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" bson:"updated_at" db:"updated_at"`
}
