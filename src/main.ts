
import { NestFactory } from '@nestjs/core';
import {
  Transport,
  MicroserviceOptions,
} from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';

async function bootstrap() {

  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({

    transport: Transport.MQTT,

    options: {

      url: configService.getOrThrow<string>('BROKER_URL'),
      username: configService.getOrThrow<string>('MQTT_USER'),
      password: configService.getOrThrow<string>('MQTT_PASSWORD'),

    },
    
  });

  await app.startAllMicroservices();

  const port = configService.get('PORT')

  await app.listen(port);

}

bootstrap();
