import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, Matches, IsOptional, IsEnum, IsDateString, IsIn } from 'class-validator';
import { UserGender, UserRole } from '../../users/schemas/user.schema';
import { STRONG_PASSWORD_MESSAGE, STRONG_PASSWORD_REGEX } from '../constants/password.constants';

const PUBLIC_REGISTER_ROLES = [UserRole.STUDENT, UserRole.PROFESSIONAL] as const;

export class CreateUserDto {
    @ApiProperty({ example: 'test@gmail.com', description: 'Correo electrónico del usuario' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'P@ssw0rd123', description: 'Contraseña segura (8-72 caracteres, mayúscula, minúscula, número y símbolo)' })
    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    @MaxLength(72, { message: 'La contraseña no puede superar los 72 caracteres' })
    @Matches(STRONG_PASSWORD_REGEX, { message: STRONG_PASSWORD_MESSAGE })
    password: string;

    @ApiProperty({ example: 'Juan Pérez', description: 'Nombre completo' })
    @IsString()
    @MinLength(2)
    name: string;

    @ApiProperty({ enum: PUBLIC_REGISTER_ROLES, example: UserRole.STUDENT, description: 'Tipo de cuenta (solo student o professional)', required: false })
    @IsOptional()
    @IsIn(PUBLIC_REGISTER_ROLES, { message: 'Rol no permitido para registro público' })
    role?: UserRole;

    @ApiProperty({ example: '1995-10-20', description: 'Fecha de nacimiento', required: false })
    @IsOptional()
    @IsDateString()
    birthDate?: Date;

    @ApiProperty({ enum: UserGender, example: 'male', description: 'Sexo', required: false })
    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

}