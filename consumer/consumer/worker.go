package consumer

import (
	"log"
	"time"

	"github.com/example/distributed-task-consumer/handler"
	"github.com/example/distributed-task-consumer/model"
	"github.com/example/distributed-task-consumer/rabbitmq"
	amqp "github.com/rabbitmq/amqp091-go"
)

type Worker struct {
	connManager *rabbitmq.ConnectionManager
	queue       string
}

func NewWorker(connManager *rabbitmq.ConnectionManager, queue string) *Worker {
	return &Worker{connManager: connManager, queue: queue}
}

func (w *Worker) Start() error {
	go func() {
		for {
			deliveries, err := w.connManager.Consume(w.queue)
			if err != nil {
				log.Printf("failed to start consumer: %v", err)
				time.Sleep(3 * time.Second)
				continue
			}

			for delivery := range deliveries {
				w.handleDelivery(delivery)
			}

			log.Println("delivery channel closed, reconnecting...")
			time.Sleep(2 * time.Second)
		}
	}()

	return nil
}

func (w *Worker) handleDelivery(d amqp.Delivery) {
	msg, err := model.ParseTaskMessage(d.Body)
	if err != nil {
		log.Printf("invalid task payload: %v", err)
		_ = d.Nack(false, false)
		return
	}

	switch d.RoutingKey {
	case "task.email":
		err = handler.HandleEmailTask(msg)
	case "task.whatsapp":
		err = handler.HandleWhatsAppTask(msg)
	case "task.report":
		err = handler.HandleReportTask(msg)
	default:
		log.Printf("unknown routing key: %s", d.RoutingKey)
		err = handler.HandleUnknownTask(msg)
	}

	if err != nil {
		log.Printf("task processing failed for key %s: %v", d.RoutingKey, err)
		_ = d.Nack(false, true)
		return
	}

	if err := d.Ack(false); err != nil {
		log.Printf("failed to ack message: %v", err)
	}
}
