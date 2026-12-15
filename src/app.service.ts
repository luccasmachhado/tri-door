import { Injectable } from '@nestjs/common';
import { CreateReadingDto } from './door/dto/create-reading.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Reading } from './door/entities/reading.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class AppService {

  constructor(
    @InjectRepository(Reading)
    private readonly readingRepository: Repository<Reading>,
  ){}
  
  async create(createReadingDto: CreateReadingDto){

    const newReading = {
      ...createReadingDto,
      readding_data: new Date(),
    }

    await this.readingRepository.create(newReading)
  }

}
