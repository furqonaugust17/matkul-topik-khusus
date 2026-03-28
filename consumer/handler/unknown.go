package handler

import (
	"errors"
	"log"

	"github.com/example/distributed-task-consumer/model"
)

func HandleUnknownTask(msg model.TaskMessage) error {
	log.Printf("[Unknown] received unsupported task type=%s", msg.Type)
	return errors.New("unsupported task type")
}
