import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class SaveDemographicsDto {
    @ApiProperty({ example: 18, description: 'Edad del estudiante (10-99)' })
    @IsInt()
    @Min(10)
    @Max(99)
    age: number;

    @ApiProperty({ example: 'Masculino', description: 'Género del estudiante' })
    @IsString()
    @MinLength(1)
    gender: string;
}
