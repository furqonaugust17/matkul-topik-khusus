const express = require('express');
const opentelemetry = require('@opentelemetry/api');
const winston = require('winston');
const Transport = require('winston-transport');
const { logs } = require('@opentelemetry/api-logs');

class OTLPLogTransport extends Transport {
  constructor(opts) {
    super(opts);
    this.logger = logs.getLogger('winston-otlp');
  }

  log(info, callback) {
    setImmediate(() => {
      this.emit('logged', info);
    });
    
    this.logger.emit({
      severityText: info.level.toUpperCase(),
      body: info.message,
      attributes: { ...info }
    });
    
    callback();
  }
}

const app = express();
const port = 3000;

const tracer = opentelemetry.trace.getTracer('manual-instrumentation');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new OTLPLogTransport()
  ]
});

// Middleware to simulate some random processing
const randomDelay = (req, res, next) => {
  const delay = Math.floor(Math.random() * 200) + 50;
  setTimeout(next, delay);
};

app.get('/', randomDelay, (req, res) => {
  logger.info('Received request on /');
  res.send('Hello World! OpenTelemetry is active.');
});

app.get('/process', randomDelay, (req, res) => {
  // Manual instrumentation span 1
  tracer.startActiveSpan('process-data', (span) => {
    span.setAttribute('custom.attribute.process_type', 'heavy-computation');
    
    logger.info('Processing heavy computation data');
    
    // Simulate heavy computation
    let sum = 0;
    for (let i = 0; i < 1000000; i++) {
      sum += i;
    }
    
    span.addEvent('Computation finished');
    
    // Manual instrumentation span 2 inside span 1
    tracer.startActiveSpan('save-database-mock', (dbSpan) => {
      dbSpan.setAttribute('db.system', 'mock-db');
      setTimeout(() => {
        dbSpan.end(); // end db span
        span.end(); // end process span
        res.json({ status: 'success', data: sum });
      }, 50);
    });
  });
});

app.get('/error', (req, res) => {
  logger.error('Internal Server Error simulated triggered');
  res.status(500).json({ error: 'Internal Server Error simulated' });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
