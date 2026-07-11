import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';

async function bootstrap() {
  // Use abortOnError: false to prevent crashing if DB/Redis is not running
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });

  const config = new DocumentBuilder()
    .setTitle('EventHub API')
    .setDescription('The EventHub Ticketing System API description')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  fs.writeFileSync('../docs/api-spec.json', JSON.stringify(document, null, 2));
  console.log('Swagger spec exported!');
  process.exit(0);
}
bootstrap().catch(e => {
  console.error(e);
  process.exit(1);
});
