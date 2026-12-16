
import { Controller, Inject, Logger} from '@nestjs/common';
import { EventPattern, MessagePattern, Payload, ClientProxy } from '@nestjs/microservices';
import { AppService } from './app.service.js';
import { createReadingSchema } from './door/dto/create-reading.dto.js';
import type { CreateReadingDto } from './door/dto/create-reading.dto.js';
import { DoorService } from './door/door.service.js';
import { deviceStatusSchema } from './door/dto/device-status.dto.js';


@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly doorService: DoorService,
    @Inject('MQTT_SERVICE')
    private readonly mqttClient: ClientProxy,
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

    const door = await this.doorService.findByDevice(deviceID);

    if (!door) {
      this.logger.warn(
        `Nenhuma porta ativa cadastrada para o DeviceID ${deviceID}`,
      );
      return;
    }

    await this.appService.create(validation.data, door);

    this.mqttClient.emit('home/command/reply', {
      deviceID,
      success: true,
      message: 'Leitura registrada no banco com sucesso!',
    });

    this.logger.log('Leitura salva com sucesso!');
  }

  @EventPattern('home/device/+/status')
  async handleDeviceStatus(@Payload() data: unknown) {

    const validation = deviceStatusSchema.safeParse(data);

    if (!validation.success) {
      this.logger.warn(
        `Payload de status inválido: ${JSON.stringify(validation.error.issues)}`,
      );
      return;
    }

    const { deviceID, status } = validation.data;

    try {
      const door = await this.doorService.updateDeviceStatus(
        deviceID,
        status,
      );

      this.logger.log(
        `Porta: ${door.name} | DeviceID: ${deviceID} | Status: ${status}`,
      );

    } catch (error) {
      this.logger.error(
        `Erro ao atualizar status do DeviceID ${deviceID}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

}
