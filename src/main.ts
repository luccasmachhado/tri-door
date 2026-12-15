import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const tempApp = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.MQTT,
    },
  );

  const configService = tempApp.get(ConfigService);

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.MQTT,
      options: {
        url: configService.get<string>('BROKER_URL'),
        username: configService.get<string>('MQTT_USER'),
        password: configService.get<string>('MQTT_PASSWORD'),
      },
    },
  );

  await tempApp.close();
  await app.listen();
}

await bootstrap();