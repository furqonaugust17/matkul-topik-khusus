package router

import (
	"net/http"

	"github.com/example/distributed-task-publisher/controller"
)

func NewRouter(taskController *controller.TaskController) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/tasks", taskController.CreateTask)
	return mux
}
