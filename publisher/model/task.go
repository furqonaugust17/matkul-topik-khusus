package model

import (
	"encoding/json"
	"errors"
	"strings"
	"time"
)

const (
	TaskTypeEmail    = "email"
	TaskTypeWhatsApp = "whatsapp"
	TaskTypeReport   = "report"
)

var errInvalidTaskType = errors.New("invalid task type")

// TaskRequest is the input payload for the Publisher API.
type TaskRequest struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}

// TaskMessage is the payload that will be sent to RabbitMQ.
type TaskMessage struct {
	Type      string          `json:"type"`
	Payload   json.RawMessage `json:"payload"`
	CreatedAt time.Time       `json:"created_at"`
}

func (t TaskRequest) NormalizeType() string {
	return strings.ToLower(strings.TrimSpace(t.Type))
}

func IsValidTaskType(taskType string) bool {
	switch strings.ToLower(strings.TrimSpace(taskType)) {
	case TaskTypeEmail, TaskTypeWhatsApp, TaskTypeReport:
		return true
	default:
		return false
	}
}

func RoutingKey(taskType string) (string, error) {
	switch strings.ToLower(strings.TrimSpace(taskType)) {
	case TaskTypeEmail:
		return "task.email", nil
	case TaskTypeWhatsApp:
		return "task.whatsapp", nil
	case TaskTypeReport:
		return "task.report", nil
	default:
		return "", errInvalidTaskType
	}
}
