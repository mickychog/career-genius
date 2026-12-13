import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX } from '../constants/password.constants';

export class ChangePasswordDto {
    @ApiProperty({ description: 'Contraseña actual del usuario' })
    @IsString()
    @MinLength(1, { message: 'La contraseña actual es requerida' })
    oldPassword: string;

    @ApiProperty({ description: 'Nueva contraseña segura (8-72 caracteres, mayúscula, minúscula, número y símbolo)' })
    @IsString()
    @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres' })
    @MaxLength(72, { message: 'La nueva contraseña no puede superar los 72 caracteres' })
    @Matches(STRONG_PASSWORD_REGEX, { message: STRONG_PASSWORD_MESSAGE })
    newPassword: string;
}
