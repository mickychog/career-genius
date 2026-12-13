import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsEnum, IsBoolean, Matches, MaxLength } from 'class-validator';
import { UserGender } from '../schemas/user.schema'; // Asegúrate de que UserGender esté bien definido

export class UpdateUserDto {
    @ApiProperty({ description: 'Nombre completo' })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ description: 'Titular profesional (Ej: Estudiante / Técnico)' })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    headline?: string;

    @ApiProperty({ description: 'Resumen de perfil/Bio' })
    @IsOptional()
    @IsString()
    summary?: string;

    @ApiProperty({ description: 'Teléfono (Ej: +59171234567 o 71234567)' })
    @IsOptional()
    @IsString()
    @Matches(/^\+?[0-9\s\-()]{6,20}$/, { message: 'El teléfono debe contener un formato válido (6 a 20 dígitos, puede incluir +591)' })
    phone?: string;

    @ApiProperty({ description: 'Departamento de residencia (Ej: La Paz, Santa Cruz)' })
    @IsOptional()
    @IsString()
    location?: string;

    @ApiProperty({ description: 'Fecha de nacimiento' })
    @IsOptional()
    @IsDateString()
    birthDate?: Date;

    @ApiProperty({ enum: UserGender, description: 'Sexo del usuario' })
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @ApiProperty({ description: 'Recibir newsletter semanal', required: false })
    @IsOptional()
    @IsBoolean()
    weeklyNewsletter?: boolean;

    @ApiProperty({ description: 'Prioridad educativa (Universidad, Instituto Técnico, Emprendimiento)', required: false })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    educationPriority?: string;
}