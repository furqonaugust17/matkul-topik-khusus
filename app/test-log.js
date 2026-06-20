const { NodeSDK } = require('@opentelemetry/sdk-node');
const { SimpleLogRecordProcessor, ConsoleLogRecordExporter } = require('@opentelemetry/sdk-logs');
const { logs } = require('@opentelemetry/api-logs');

const sdk = new NodeSDK({
  logRecordProcessor: new SimpleLogRecordProcessor(new ConsoleLogRecordExporter())
});
sdk.start();

const logger = logs.getLogger('test');
logger.emit({ body: 'Hello SDK Logs with matching versions' });
sdk.shutdown();
