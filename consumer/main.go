package main

import (
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/example/distributed-task-consumer/consumer"
	"github.com/example/distributed-task-consumer/rabbitmq"
)

func main() {
	rabbitURL := getEnv("RABBITMQ_URL", "amqp://guest:guest@localhost:5672/")
	exchangeName := getEnv("RABBITMQ_EXCHANGE", "tasks_exchange")
	queueName := getEnv("RABBITMQ_QUEUE", "tasks_worker")

	connManager := rabbitmq.NewConnectionManager(rabbitURL)
	for {
		if err := connManager.Connect(exchangeName, queueName); err != nil {
			log.Printf("failed to connect to RabbitMQ, retrying in 3s: %v", err)
			time.Sleep(3 * time.Second)
			continue
		}
		break
	}
	defer connManager.Close()

	worker := consumer.NewWorker(connManager, queueName)
	if err := worker.Start(); err != nil {
		log.Fatalf("failed to start worker: %v", err)
	}

	// Wait for termination signal to shut down gracefully.
	sigs := make(chan os.Signal, 1)
	signal.Notify(sigs, syscall.SIGINT, syscall.SIGTERM)
	<-sigs

	log.Println("shutting down consumer...")
	time.Sleep(time.Second)
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
