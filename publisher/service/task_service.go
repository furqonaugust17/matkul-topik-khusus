package service

import (
	"context"
	"encoding/json"
	"time"

	"github.com/example/distributed-task-publisher/model"
	"github.com/example/distributed-task-publisher/rabbitmq"
)

type TaskService struct {
	connManager *rabbitmq.ConnectionManager
	exchange    string
}

func NewTaskService(connManager *rabbitmq.ConnectionManager, exchange string) *TaskService {
	return &TaskService{
		connManager: connManager,
		exchange:    exchange,
	}
}

func (s *TaskService) PublishTask(ctx context.Context, req model.TaskRequest) error {
	taskMessage := model.TaskMessage{
		Type:      req.Type,
		Payload:   req.Payload,
		CreatedAt: time.Now().UTC(),
	}

	body, err := json.Marshal(taskMessage)
	if err != nil {
		return err
	}

	routingKey, err := model.RoutingKey(req.Type)
	if err != nil {
		return err
	}

	// The API is asynchronous from the task processing perspective:
	// it publishes to RabbitMQ and returns quickly, while workers process later.
	return s.connManager.Publish(s.exchange, routingKey, body)
}
