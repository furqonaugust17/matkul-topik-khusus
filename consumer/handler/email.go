package handler

import (
    "log"
    "time"

    "github.com/example/distributed-task-consumer/model"
)

func HandleEmailTask(msg model.TaskMessage) error {
    // Simulate email notification processing.
    log.Printf("[Email] processing task type=%s created_at=%s payload=%s", msg.Type, msg.CreatedAt.Format(time.RFC3339), string(msg.Payload))
    time.Sleep(500 * time.Millisecond)
    log.Println("[Email] notification sent successfully")
    return nil
}
