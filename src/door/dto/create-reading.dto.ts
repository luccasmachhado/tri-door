import { IsDate, IsNumber} from 'class-validator';

export class CreateReadingDto {

  @IsNumber()
  reading: number

  @IsNumber()
  deviceID: number
  
}