package handler

import (
	"log"
	"time"

	"github.com/example/distributed-task-consumer/model"
)

func HandleReportTask(msg model.TaskMessage) error {
	// Simulate report generation task processing.
	log.Printf("[Report] processing task type=%s created_at=%s payload=%s", msg.Type, msg.CreatedAt.Format(time.RFC3339), string(msg.Payload))
	time.Sleep(700 * time.Millisecond)
	log.Println("[Report] report generated successfully")
	return nil
}
