
import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service.js';
import { CreateReadingDto } from './door/dto/create-reading.dto.js';
import { DoorService } from './door/door.service.js';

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

    const readingDto = new CreateReadingDto();

    readingDto.reading = reading;
    readingDto.deviceID = deviceID;

    const door = await this.doorService.fundByDevice(deviceID);

    if (!door) {
      this.logger.warn(
        `Nenhuma porta ativa cadastrada para o DeviceID ${deviceID}`,
      );
      return;
    }

    // Salva a leitura
    await this.appService.create(readingDto, door);

    this.logger.log('Leitura salva com sucesso!');
  }
}
