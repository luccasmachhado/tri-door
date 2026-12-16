import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Delete,
  UsePipes,
  Patch,
} from '@nestjs/common';

import { createDoorSchema } from './dto/create-door.dto.js';

import type { CreateDoorDto } from './dto/create-door.dto.js';

import { updateDoorSchema} from './dto/update-door.dto.js';

import type { UpdateDoorDto } from './dto/update-door.dto.js';

import { DoorService } from './door.service.js';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';


@Controller('door')
export class DoorController {
    
    constructor(private readonly doorService: DoorService){}

    @Get()
    findAll(){
        return this.doorService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number){
        return this.doorService.findOne(id)
    }

    @Post()
    @UsePipes(new ZodValidationPipe(createDoorSchema))
    async create
    (
        @Body() createDoorDto: CreateDoorDto
    )
    {
        return this.doorService.create(createDoorDto)
    }

    @Patch(':id')
    async update
    (
        @Param('id', ParseIntPipe) id: number, 
        @Body(new ZodValidationPipe(updateDoorSchema)) updateDoorDto: UpdateDoorDto
    )
    {
        return this.doorService.update(id, updateDoorDto)
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number){
        return this.doorService.remove(id)
    }
    
}

