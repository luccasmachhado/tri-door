import { Module } from '@nestjs/common';
import { DoorController } from './door.controller.js';
import { DoorService } from './door.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reading } from './entities/reading.entity.js';
import { Door } from './entities/door.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Reading, Door])],
  controllers: [DoorController],
  providers: [DoorService]
})
export class DoorModule {}
