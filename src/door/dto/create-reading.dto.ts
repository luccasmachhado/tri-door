import { IsDate, IsNumber} from 'class-validator';

export class CreateReadingDto {

  @IsNumber()
  reading: number

  @IsNumber()
  diviceID: number
  
}