import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class SelectCareerDto {
    @ApiProperty({ example: 'Ingeniería de Sistemas', description: 'Nombre de la carrera elegida' })
    @IsString()
    @MinLength(2)
    @MaxLength(150)
    careerName: string;
}
