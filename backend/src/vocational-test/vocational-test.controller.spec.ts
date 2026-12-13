import { Test, TestingModule } from '@nestjs/testing';
import { VocationalTestController } from './vocational-test.controller';
import { VocationalTestService } from './vocational-test.service';

describe('VocationalTestController', () => {
  let controller: VocationalTestController;
  let service: {
    resetUserHistory: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      resetUserHistory: jest.fn().mockResolvedValue({ deletedCount: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [VocationalTestController],
      providers: [{ provide: VocationalTestService, useValue: service }],
    }).compile();

    controller = module.get<VocationalTestController>(VocationalTestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate resetHistory to VocationalTestService', async () => {
    const res = await controller.resetHistory({ user: { sub: 'user-1' } });
    expect(service.resetUserHistory).toHaveBeenCalledWith('user-1');
    expect(res).toEqual({ deletedCount: 1 });
  });
});
