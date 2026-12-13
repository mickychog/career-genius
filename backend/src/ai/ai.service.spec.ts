import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) =>
              key === 'GEMINI_API_KEY' ? 'test-gemini-key' : undefined,
            ),
          },
        },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('should be defined when GEMINI_API_KEY is provided', () => {
    expect(service).toBeDefined();
  });

  it('should throw if GEMINI_API_KEY is missing', async () => {
    await expect(
      Test.createTestingModule({
        providers: [
          AiService,
          {
            provide: ConfigService,
            useValue: { get: jest.fn(() => undefined) },
          },
        ],
      }).compile(),
    ).rejects.toThrow('GEMINI_API_KEY no está definida en las variables de entorno');
  });
});
