import { IsNumber, IsString} from 'class-validator';

export class CreateDoorDto {

  @IsString()
  name: string

  @IsNumber()
  diviceID: number

  isActive: boolean;
  
}