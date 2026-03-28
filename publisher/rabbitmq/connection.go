package rabbitmq

import (
	"log"
	"sync"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

type ConnectionManager struct {
	url      string
	exchange string
	conn     *amqp.Connection
	ch       *amqp.Channel
	mu       sync.RWMutex
	notifyCh chan *amqp.Error
	done     chan struct{}
}

func NewConnectionManager(url string) *ConnectionManager {
	return &ConnectionManager{
		url:  url,
		done: make(chan struct{}),
	}
}

func (m *ConnectionManager) Connect(exchange string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if m.conn != nil && !m.conn.IsClosed() {
		return nil
	}

	conn, err := amqp.Dial(m.url)
	if err != nil {
		return err
	}

	ch, err := conn.Channel()
	if err != nil {
		_ = conn.Close()
		return err
	}

	if err := ch.ExchangeDeclare(
		exchange,
		"direct",
		true,
		false,
		false,
		false,
		nil,
	); err != nil {
		_ = ch.Close()
		_ = conn.Close()
		return err
	}

	m.conn = conn
	m.ch = ch
	m.exchange = exchange
	m.notifyCh = make(chan *amqp.Error, 1)
	m.conn.NotifyClose(m.notifyCh)

	go m.watchConnection()

	log.Printf("connected to RabbitMQ and declared exchange %s", exchange)
	return nil
}

func (m *ConnectionManager) watchConnection() {
	for {
		select {
		case err := <-m.notifyCh:
			if err != nil {
				log.Printf("rabbitmq connection closed: %v", err)
				m.reconnectLoop()
				return
			}
		case <-m.done:
			return
		}
	}
}

func (m *ConnectionManager) reconnectLoop() {
	backoff := time.Second * 3
	for {
		select {
		case <-m.done:
			return
		default:
			log.Printf("attempting RabbitMQ reconnect...")
			if err := m.Connect(m.exchange); err == nil {
				log.Printf("RabbitMQ reconnect successful")
				return
			}
			log.Printf("RabbitMQ reconnect failed, retrying in %s", backoff)
			time.Sleep(backoff)
			if backoff < time.Minute {
				backoff *= 2
			}
		}
	}
}

func (m *ConnectionManager) Publish(exchange, routingKey string, body []byte) error {
	m.mu.RLock()
	ch := m.ch
	m.mu.RUnlock()

	if ch == nil {
		return amqp.ErrClosed
	}

	return ch.Publish(
		exchange,
		routingKey,
		false,
		false,
		amqp.Publishing{
			ContentType: "application/json",
			Body:        body,
			Timestamp:   time.Now(),
		},
	)
}

func (m *ConnectionManager) Close() {
	close(m.done)

	m.mu.Lock()
	if m.ch != nil {
		_ = m.ch.Close()
	}
	if m.conn != nil {
		_ = m.conn.Close()
	}
	m.mu.Unlock()
}
