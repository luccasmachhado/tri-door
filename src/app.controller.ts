
import { Controller, Logger, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service.js';
import { createReadingSchema } from './door/dto/create-reading.dto.js';
import type { CreateReadingDto } from './door/dto/create-reading.dto.js';
import { DoorService } from './door/door.service.js';
import { ZodValidationPipe } from './common/pipes/zod-validation.pipe.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly doorService: DoorService,
  ) {}

  private readonly logger = new Logger(AppController.name);

  @MessagePattern('home/command')
  async handleDistance(@Payload() data: string | Buffer) {

    const payload = Buffer.isBuffer(data)
      ? data.toString('utf8')
      : data;

    const [distanceRaw, deviceIdRaw] = payload.split(',');

    const reading = Number(distanceRaw);
    const deviceID = Number(deviceIdRaw);

    if (
      !Number.isFinite(reading) ||
      !Number.isInteger(deviceID) ||
      deviceID <= 0
    ) {
      this.logger.warn(`Payload MQTT inválido: ${payload}`);
      return;
    }

    const openDoor = reading > 20.0;

    this.logger.log(
      `Distância: ${reading.toFixed(2)} cm | DeviceID: ${deviceID} | ${
        openDoor ? 'PORTA ABERTA' : 'PORTA FECHADA'
      }`,
    );

    const readingDto: CreateReadingDto = {
      reading: reading,
      deviceID: deviceID
    }

    const validation = createReadingSchema.safeParse(readingDto);

    if (!validation.success) {
      this.logger.warn(
        `Erro de validação: ${JSON.stringify(validation.error.issues)}`
      );
      return;
    }

    const door = await this.doorService.fundByDevice(deviceID);

    if (!door) {
      this.logger.warn(
        `Nenhuma porta ativa cadastrada para o DeviceID ${deviceID}`,
      );
      return;
    }

    // Salva a leitura
    await this.appService.create(validation.data, door);

    this.logger.log('Leitura salva com sucesso!');
  }
}
