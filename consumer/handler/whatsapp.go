package handler

import (
    "log"
    "time"

    "github.com/example/distributed-task-consumer/model"
)

func HandleWhatsAppTask(msg model.TaskMessage) error {
    // Simulate WhatsApp notification processing.
    log.Printf("[WhatsApp] processing task type=%s created_at=%s payload=%s", msg.Type, msg.CreatedAt.Format(time.RFC3339), string(msg.Payload))
    time.Sleep(500 * time.Millisecond)
    log.Println("[WhatsApp] message sent successfully")
    return nil
}
