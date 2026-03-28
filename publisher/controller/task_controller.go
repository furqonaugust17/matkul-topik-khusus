package controller

import (
	"encoding/json"
	"net/http"

	"github.com/example/distributed-task-publisher/model"
	"github.com/example/distributed-task-publisher/service"
)

type TaskController struct {
	service *service.TaskService
}

func NewTaskController(svc *service.TaskService) *TaskController {
	return &TaskController{service: svc}
}

func (c *TaskController) CreateTask(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}

	var req model.TaskRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid JSON payload", http.StatusBadRequest)
		return
	}

	req.Type = req.NormalizeType()
	if !model.IsValidTaskType(req.Type) {
		http.Error(w, "type must be one of: email, whatsapp, report", http.StatusBadRequest)
		return
	}

	if len(req.Payload) == 0 || string(req.Payload) == "null" {
		http.Error(w, "payload must be provided", http.StatusBadRequest)
		return
	}

	if err := c.service.PublishTask(r.Context(), req); err != nil {
		http.Error(w, "failed to publish task", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusAccepted)
	_ = json.NewEncoder(w).Encode(map[string]string{
		"status":   "accepted",
		"taskType": req.Type,
		"message":  "task published successfully",
	})
}
