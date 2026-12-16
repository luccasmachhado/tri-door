
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Door, DeviceStatus  } from './entities/door.entity.js';
import { CreateDoorDto } from './dto/create-door.dto.js';
import { UpdateDoorDto } from './dto/update-door.dto.js';

@Injectable()
export class DoorService {
  constructor(
    @InjectRepository(Door)
    private doorRepository: Repository<Door>
  ) {}

  async findAll(){
    
    const doors = await this.doorRepository.find()
    return doors
    
  }

  async findOne(id: number): Promise<Door | null> {
    return await this.doorRepository.findOneBy({ id });
  }

  async findByDevice(deviceID: number): Promise<Door | null>{

    const door = await this.doorRepository.findOne({
        where: {
            deviceID: deviceID,
            isActive: true
        }
    })

    return door
  }

  async updateDeviceStatus(
    deviceID: number,
    status: DeviceStatus,
  ) {
    const door = await this.findByDevice(deviceID)

    if (!door) {
      throw new NotFoundException(
        `Nenhuma porta Ativa encontrada para o DeviceID ${deviceID}`,
      );
    }

    door.status = status;
    door.lastSeen = new Date();

    return this.doorRepository.save(door);
  }

  async create(createDoorDto : CreateDoorDto ){

    const newDoor = createDoorDto

    const door = this.doorRepository.create(newDoor)

    return this.doorRepository.save(door)
  }

  async update(id: number, updateDoorDto: UpdateDoorDto) {

    const updatedDoor = await this.doorRepository.preload({
      id,
      ...updateDoorDto
    });

    if (!updatedDoor) {
      throw new NotFoundException(`Door with ID ${id} was not found.`);
    }

    return this.doorRepository.save(updatedDoor);
  }

  async remove(id: number): Promise<void> {
    await this.doorRepository.delete(id);
  }
}
