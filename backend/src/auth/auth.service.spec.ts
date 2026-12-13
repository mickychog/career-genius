import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: {
    findOneByEmail: jest.Mock;
    findOneById: jest.Mock;
    create: jest.Mock;
    findOrCreateGoogleUser: jest.Mock;
  };
  let jwtService: { sign: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findOneByEmail: jest.fn(),
      findOneById: jest.fn(),
      create: jest.fn(),
      findOrCreateGoogleUser: jest.fn(),
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should reject registration when email already exists', async () => {
    usersService.findOneByEmail.mockResolvedValue({ email: 'dup@test.com' });

    await expect(
      service.register({
        email: 'dup@test.com',
        password: 'Password123',
        name: 'Test User',
        role: UserRole.STUDENT,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should downgrade ADMIN role to STUDENT during public registration', async () => {
    usersService.findOneByEmail.mockResolvedValue(null);
    usersService.create.mockResolvedValue({
      toObject: () => ({
        _id: 'user-123',
        email: 'attacker@test.com',
        name: 'Attacker',
        role: UserRole.STUDENT,
      }),
    });

    const result = await service.register({
      email: 'attacker@test.com',
      password: 'Password123',
      name: 'Attacker',
      role: UserRole.ADMIN,
    });

    expect(usersService.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: UserRole.STUDENT }),
    );
    expect(result.user.role).toBe(UserRole.STUDENT);
  });

  it('should reject changePassword when newPassword equals oldPassword', async () => {
    await expect(
      service.changePassword('user-123', 'SamePass1!', 'SamePass1!'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject changePassword when oldPassword is incorrect', async () => {
    usersService.findOneById.mockResolvedValue({
      comparePassword: jest.fn().mockResolvedValue(false),
    });

    await expect(
      service.changePassword('user-123', 'wrong-pass', 'NewPass123'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should update and save password when oldPassword is valid', async () => {
    const saveMock = jest.fn().mockResolvedValue(undefined);
    const mockUser = {
      password: 'hashed-old-password',
      comparePassword: jest.fn().mockResolvedValue(true),
      save: saveMock,
    };
    usersService.findOneById.mockResolvedValue(mockUser);

    const result = await service.changePassword(
      'user-123',
      'CurrentPass123',
      'NewPass1234',
    );

    expect(mockUser.password).toBe('NewPass1234');
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(result.message).toContain('actualizada');
  });
});
