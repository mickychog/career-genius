import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
    @ApiProperty({ description: 'Contraseña actual del usuario' })
    @IsString()
    @MinLength(1, { message: 'La contraseña actual es requerida' })
    oldPassword: string;

    @ApiProperty({ description: 'Nueva contraseña (mínimo 8 caracteres)' })
    @IsString()
    @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
    newPassword: string;
}
