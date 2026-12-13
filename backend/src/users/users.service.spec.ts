import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './schemas/user.schema';
import { TestSession } from '../vocational-test/schemas/test-session.schema';

describe('UsersService', () => {
  let service: UsersService;
  let userModel: { findByIdAndUpdate: jest.Mock };

  beforeEach(async () => {
    userModel = {
      findByIdAndUpdate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: userModel },
        { provide: getModelToken(TestSession.name), useValue: {} },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should exclude password hash when updating user profile', async () => {
    const execMock = jest.fn().mockResolvedValue({ _id: 'u1', name: 'Ana' });
    const selectMock = jest.fn().mockReturnValue({ exec: execMock });
    userModel.findByIdAndUpdate.mockReturnValue({ select: selectMock });

    const updated = await service.updateProfile('u1', {
      name: 'Ana',
      phone: '+59171234567',
      location: 'La Paz',
    });

    expect(selectMock).toHaveBeenCalledWith('-password');
    expect(updated).toEqual({ _id: 'u1', name: 'Ana' });
  });

  it('should throw NotFoundException if user does not exist on updateProfile', async () => {
    const execMock = jest.fn().mockResolvedValue(null);
    const selectMock = jest.fn().mockReturnValue({ exec: execMock });
    userModel.findByIdAndUpdate.mockReturnValue({ select: selectMock });

    await expect(
      service.updateProfile('missing-id', { name: 'Ghost' }),
    ).rejects.toThrow(NotFoundException);
  });
});
