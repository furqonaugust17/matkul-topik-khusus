package repositories

import (
	"context"
	"taskapi/models"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
)

type MongoTaskRepository interface {
	Create(ctx context.Context, task *models.Task) error
	Update(ctx context.Context, task *models.Task) error
	Delete(ctx context.Context, id string) error
	GetAll(ctx context.Context) ([]models.Task, error)
	GetByID(ctx context.Context, id string) (*models.Task, error)
}

type mongoTaskRepository struct {
	collection *mongo.Collection
}

func NewMongoTaskRepository(db *mongo.Database) MongoTaskRepository {
	return &mongoTaskRepository{
		collection: db.Collection("tasks"),
	}
}

func (r *mongoTaskRepository) Create(ctx context.Context, task *models.Task) error {
	_, err := r.collection.InsertOne(ctx, task)
	return err
}

func (r *mongoTaskRepository) Update(ctx context.Context, task *models.Task) error {
	filter := bson.M{"_id": task.ID}
	update := bson.M{"$set": task}
	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}

func (r *mongoTaskRepository) Delete(ctx context.Context, id string) error {
	filter := bson.M{"_id": id}
	_, err := r.collection.DeleteOne(ctx, filter)
	return err
}

// Operasi Get dilakukan eksklusif di MongoDB untuk performa lebih cepat
func (r *mongoTaskRepository) GetAll(ctx context.Context) ([]models.Task, error) {
	var tasks []models.Task
	
	// Gunakan cursor agar menghemat penggunaan memori ram
	cursor, err := r.collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx) // Pastikan cursor ditutup untuk return ke connection pool

	if err = cursor.All(ctx, &tasks); err != nil {
		return nil, err
	}

	if tasks == nil {
		return []models.Task{}, nil // Memastikan mereturn empty array (bukan null) pabila kosong
	}
	return tasks, nil
}

func (r *mongoTaskRepository) GetByID(ctx context.Context, id string) (*models.Task, error) {
	var task models.Task
	filter := bson.M{"_id": id}
	err := r.collection.FindOne(ctx, filter).Decode(&task)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			return nil, nil // Return secara elegan apabila data memang tidak ada
		}
		return nil, err
	}
	return &task, nil
}
