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

console.log("Success");
