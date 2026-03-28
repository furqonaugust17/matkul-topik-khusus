package model

import (
	"encoding/json"
	"time"
)

// TaskMessage describes the payload that is published by the Publisher and consumed by the Worker.
type TaskMessage struct {
	Type      string          `json:"type"`
	Payload   json.RawMessage `json:"payload"`
	CreatedAt time.Time       `json:"created_at"`
}

func ParseTaskMessage(body []byte) (TaskMessage, error) {
	var msg TaskMessage
	err := json.Unmarshal(body, &msg)
	return msg, err
}
