package main

import (
	"log"
	"net/http"
	"os"
	"time"

	"github.com/example/distributed-task-publisher/controller"
	"github.com/example/distributed-task-publisher/rabbitmq"
	"github.com/example/distributed-task-publisher/router"
	"github.com/example/distributed-task-publisher/service"
)

func main() {
	httpAddr := getEnv("HTTP_ADDR", ":8080")
	rabbitURL := getEnv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")
	exchangeName := getEnv("RABBITMQ_EXCHANGE", "tasks_exchange")

	connManager := rabbitmq.NewConnectionManager(rabbitURL)
	for {
		if err := connManager.Connect(exchangeName); err != nil {
			log.Printf("failed to connect to RabbitMQ, retrying in 3s: %v", err)
			time.Sleep(3 * time.Second)
			continue
		}
		break
	}
	defer connManager.Close()

	taskService := service.NewTaskService(connManager, exchangeName)
	taskController := controller.NewTaskController(taskService)

	server := &http.Server{
		Addr:    httpAddr,
		Handler: router.NewRouter(taskController),
	}

	log.Printf("Publisher API running on %s", httpAddr)
	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("server error: %v", err)
	}
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
