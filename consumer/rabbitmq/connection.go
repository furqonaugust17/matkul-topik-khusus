package rabbitmq

import (
	"log"
	"sync"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

type ConnectionManager struct {
	url         string
	conn        *amqp.Connection
	ch          *amqp.Channel
	notifyCh    chan *amqp.Error
	done        chan struct{}
	mu          sync.RWMutex
	exchange    string
	queue       string
	routingKeys []string
}

func NewConnectionManager(url string) *ConnectionManager {
	return &ConnectionManager{
		url:         url,
		done:        make(chan struct{}),
		routingKeys: []string{"task.email", "task.whatsapp", "task.report"},
	}
}

func (m *ConnectionManager) Connect(exchange, queue string) error {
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

	if _, err := ch.QueueDeclare(
		queue,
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

	for _, routingKey := range m.routingKeys {
		if err := ch.QueueBind(queue, routingKey, exchange, false, nil); err != nil {
			_ = ch.Close()
			_ = conn.Close()
			return err
		}
	}

	m.conn = conn
	m.ch = ch
	m.exchange = exchange
	m.queue = queue
	m.notifyCh = make(chan *amqp.Error, 1)
	m.conn.NotifyClose(m.notifyCh)

	go m.watchConnection()

	log.Printf("connected to RabbitMQ exchange=%s queue=%s", exchange, queue)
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
	backoff := 2 * time.Second
	for {
		select {
		case <-m.done:
			return
		default:
			log.Printf("attempting RabbitMQ reconnect...")
			if err := m.Connect(m.exchange, m.queue); err == nil {
				log.Printf("RabbitMQ reconnect successful")
				return
			}
			log.Printf("RabbitMQ reconnect failed, retrying in %s", backoff)
			time.Sleep(backoff)
			if backoff < 30*time.Second {
				backoff *= 2
			}
		}
	}
}

func (m *ConnectionManager) Consume(queue string) (<-chan amqp.Delivery, error) {
	m.mu.RLock()
	ch := m.ch
	m.mu.RUnlock()

	if ch == nil {
		return nil, amqp.ErrClosed
	}

	return ch.Consume(
		queue,
		"",
		false,
		false,
		false,
		false,
		nil,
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
