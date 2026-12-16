
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DoorModule } from './door/door.module.js';
import { DataSource } from 'typeorm';
import { Reading } from './door/entities/reading.entity.js';
import { Door } from './door/entities/door.entity.js';
import { DoorService } from './door/door.service.js';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),

    ClientsModule.registerAsync([
      {
        name: 'MQTT_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],

        useFactory: (configService: ConfigService) => ({
          transport: Transport.MQTT,

          options: {
            url: configService.get<string>('BROKER_URL'),
            username: configService.get<string>('MQTT_USER'),
            password: configService.get<string>('MQTT_PASSWORD'),
          },
        }),
      },
    ]),
    TypeOrmModule.forFeature([Reading, Door]),
    DoorModule,
  ],

  controllers: [AppController],
  providers: [AppService, DoorService],
})

export class AppModule {
  constructor(private dataSource: DataSource){}
}
