
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateReadingDto } from './door/dto/create-reading.dto.js';
import { Reading } from './door/entities/reading.entity.js';
import { Door } from './door/entities/door.entity.js';

@Injectable()
export class AppService {
  constructor(
    @InjectRepository(Reading)
    private readonly readingRepository: Repository<Reading>,
  ) {}

  async create(createReadingDto: CreateReadingDto, door: Door) {

    const newReading = this.readingRepository.create({

      reading: createReadingDto.reading,
      reading_date: new Date(),
      door: door,
      
    });

    return await this.readingRepository.save(newReading);
  }
}
