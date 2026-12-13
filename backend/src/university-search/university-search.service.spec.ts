import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException } from '@nestjs/common';
import { UniversitySearchService } from './university-search.service';
import { TestSession } from '../vocational-test/schemas/test-session.schema';
import { AiService } from '../ai/ai.service';

describe('UniversitySearchService', () => {
  let service: UniversitySearchService;
  let testSessionModel: {
    findOne: jest.Mock;
    findByIdAndUpdate: jest.Mock;
  };
  let aiService: { getUniversityRecommendations: jest.Mock };

  beforeEach(async () => {
    testSessionModel = {
      findOne: jest.fn(),
      findByIdAndUpdate: jest.fn(),
    };
    aiService = {
      getUniversityRecommendations: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UniversitySearchService,
        { provide: getModelToken(TestSession.name), useValue: testSessionModel },
        { provide: AiService, useValue: aiService },
      ],
    }).compile();

    service = module.get<UniversitySearchService>(UniversitySearchService);
  });

  it('should throw NotFoundException if user has no completed test', async () => {
    testSessionModel.findOne.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      }),
    });

    await expect(
      service.getRecommendationsForUser('user-1', 'La Paz'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should return cached universities for the requested region without calling AI', async () => {
    const cachedList = [{ name: 'UMSA', city: 'La Paz' }];
    testSessionModel.findOne.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: 's1',
          selectedCareer: 'Ingeniería de Sistemas',
          recommendedCareers: [{ name: 'Ingeniería de Sistemas' }],
          savedUniversitiesByRegion: { 'la paz': cachedList },
        }),
      }),
    });

    const result = await service.getRecommendationsForUser('user-1', 'La Paz');

    expect(result.cached).toBe(true);
    expect(result.recommendations).toEqual(cachedList);
    expect(aiService.getUniversityRecommendations).not.toHaveBeenCalled();
  });

  it('should call AI and persist cache per region on cache miss', async () => {
    const freshList = [{ name: 'USFX', city: 'Sucre' }];
    testSessionModel.findOne.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: 's1',
          selectedCareer: 'Ingeniería de Sistemas',
          recommendedCareers: [{ name: 'Ingeniería de Sistemas' }],
          savedUniversitiesByRegion: {},
        }),
      }),
    });
    aiService.getUniversityRecommendations.mockResolvedValue(freshList);
    testSessionModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(undefined),
    });

    const result = await service.getRecommendationsForUser('user-1', 'Chuquisaca');

    expect(result.cached).toBe(false);
    expect(result.recommendations).toEqual(freshList);
    expect(aiService.getUniversityRecommendations).toHaveBeenCalledWith(
      'Ingeniería de Sistemas',
      'Chuquisaca',
    );
    expect(testSessionModel.findByIdAndUpdate).toHaveBeenCalledWith('s1', {
      $set: {
        savedUniversities: freshList,
        'savedUniversitiesByRegion.chuquisaca': freshList,
      },
    });
  });
});
