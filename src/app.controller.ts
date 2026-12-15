import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service.js';
import { create } from 'domain';
import { CreateReadingDto } from './door/dto/create-reading.dto.js';

@Controller()
export class AppController {

  constructor(private readonly appService: AppService){}
  private readonly logger = new Logger(AppController.name);
  
  @MessagePattern('home/command')
    handleDistance(@Payload() data: string) {

      const payload = data

      const [distanceRaw, deviceIdRaw] = payload.split(',');

      const reading = Number(distanceRaw);
      const deviceID = Number(deviceIdRaw);

      const createReadingDto = new CreateReadingDto();

      createReadingDto.reading = reading;
      createReadingDto.diviceID = deviceID;
          
      const openDoor = createReadingDto.reading > 20.0;
      
      this.logger.log(
        `Distância: ${createReadingDto.reading.toFixed(2)} cm | DivideID: ${createReadingDto.diviceID} | ${
          openDoor ? 'PORTA ABERTA' : 'PORTA FECHADA'
        }`,
      );    
    } 
}