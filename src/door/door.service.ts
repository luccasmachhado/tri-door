
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Door } from './entities/door.entity.js';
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

  async fundByDevice(deviceID: number): Promise<Door | null>{

    const door = await this.doorRepository.findOne({
        where: {
            deviceID: deviceID,
            isActive: true
        }
    })

    return door
  }

  async create(createDoorDto : CreateDoorDto ){

    const newDoor = createDoorDto

    const door = await this.doorRepository.create(newDoor)

    return this.doorRepository.save(door)
  }

  async update(id: number, updateDoorDto: UpdateDoorDto){

    const updatedDoor = await this.doorRepository.preload({
        id,
        ...updateDoorDto
    })

    if (!updatedDoor) {
    throw new NotFoundException(`door with ID ${id} was not found.`);
  }

    return this.doorRepository.save(updatedDoor)

  }

  async remove(id: number): Promise<void> {
    await this.doorRepository.delete(id);
  }
}
