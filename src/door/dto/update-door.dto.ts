import { IsString, IsNumber } from "class-validator";

export class UpdateDoorDto {
    
    @IsString()
    name: string
    
    @IsNumber()
    diviceID: number
        
    isActive: boolean;
}