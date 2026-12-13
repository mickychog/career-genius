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

  it('should call interactions.create with gemini-3.5-flash-lite and JSON schema on analyzeTestResults', async () => {
    const mockAnalysis = {
      profile: 'Innovador Tecnológico',
      careers: [
        {
          name: 'Ingeniería de Sistemas',
          duration: '5 años - UMSA',
          reason: 'Alta afinidad tecnológica.',
        },
      ],
      report: '### Superpoderes\nPensamiento analítico.',
    };

    const createSpy = jest.fn().mockResolvedValue({
      output_text: JSON.stringify(mockAnalysis),
    });
    (service as any).genAI = { interactions: { create: createSpy } };

    const result = await service.analyzeTestResults('[{"pregunta":"p1","respuesta":"r1"}]');

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gemini-3.5-flash-lite',
        store: false,
        generation_config: { thinking_level: 'minimal' },
        response_format: expect.objectContaining({
          type: 'text',
          mime_type: 'application/json',
        }),
      }),
    );
    expect(result).toEqual(mockAnalysis);
  });

  it('should treat Bolivia as national scope in getUniversityRecommendations', async () => {
    const createSpy = jest.fn().mockResolvedValue({
      output_text: JSON.stringify([]),
    });
    (service as any).genAI = { interactions: { create: createSpy } };

    await service.getUniversityRecommendations('Ingeniería de Sistemas', 'Bolivia');

    const callArg = createSpy.mock.calls[0][0];
    expect(callArg.input).toContain('en toda Bolivia');
    expect(callArg.input).not.toContain('departamento de **Bolivia**');
  });
});
