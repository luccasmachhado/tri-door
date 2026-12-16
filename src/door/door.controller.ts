import { Controller, Get, Post, Body, Param, ParseIntPipe, Req, Patch, Query, Delete} from '@nestjs/common';
import { CreateDoorDto } from './dto/create-door.dto.js';
import { UpdateDoorDto } from './dto/update-door.dto.js';
import { DoorService } from './door.service.js';


@Controller('door')
export class DoorController {
    
    constructor(private readonly doorService: DoorService){}

    @Get()
    findAll(@Query() paggination: any){
        return this.doorService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number){
        return this.doorService.findOne(id)
    }

    @Post()
    create(@Body() createDoorDto: CreateDoorDto){
        return this.doorService.create(createDoorDto)
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number, 
        @Body() updateDoorDto : UpdateDoorDto 
    ) {
        return this.doorService.update(id, updateDoorDto)
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number){
        return this.doorService.remove(id)
    }
    
}

