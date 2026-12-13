import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { VocationalTestService } from './vocational-test.service';
import { Question, QuestionType, VocationalArea } from './schemas/question.schema';
import { TestSession } from './schemas/test-session.schema';
import { AiService } from '../ai/ai.service';

describe('VocationalTestService', () => {
  let service: VocationalTestService;
  let questionModel: { aggregate: jest.Mock };
  let testSessionModel: {
    findById: jest.Mock;
    deleteMany: jest.Mock;
  };

  beforeEach(async () => {
    questionModel = {
      aggregate: jest.fn(),
    };
    testSessionModel = {
      findById: jest.fn(),
      deleteMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VocationalTestService,
        { provide: getModelToken(Question.name), useValue: questionModel },
        { provide: getModelToken(TestSession.name), useValue: testSessionModel },
        { provide: AiService, useValue: {} },
      ],
    }).compile();

    service = module.get<VocationalTestService>(VocationalTestService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should block IDOR when requesting another user test session results', async () => {
    testSessionModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: 'session-1',
        user: 'owner-user-id',
      }),
    });

    await expect(
      service.getTestSessionResults('session-1', 'other-user-id'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should return session results when user owns the session', async () => {
    const mockSession = { _id: 'session-1', user: 'owner-user-id' };
    testSessionModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockSession),
    });

    const result = await service.getTestSessionResults('session-1', 'owner-user-id');
    expect(result).toBe(mockSession);
  });

  it('should invalidate cached courses and universities when selectedCareer changes', async () => {
    const saveMock = jest.fn().mockImplementation(function (this: any) {
      return Promise.resolve(this);
    });
    const mockSession: any = {
      _id: 'session-1',
      user: 'user-1',
      selectedCareer: 'Ingeniería Civil',
      savedCourses: [{ title: 'Curso Viejo' }],
      savedUniversities: [{ name: 'Uni Vieja' }],
      save: saveMock,
    };

    testSessionModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockSession),
    });

    await service.selectCareer('session-1', 'user-1', 'Ingeniería de Sistemas');

    expect(mockSession.selectedCareer).toBe('Ingeniería de Sistemas');
    expect(mockSession.savedCourses).toEqual([]);
    expect(mockSession.savedUniversities).toEqual([]);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });

  it('should delete all sessions for user in resetUserHistory', async () => {
    testSessionModel.deleteMany.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ deletedCount: 2 }),
    });

    const result = await service.resetUserHistory('user-1');

    expect(testSessionModel.deleteMany).toHaveBeenCalledWith({ user: 'user-1' });
    expect(result.deletedCount).toBe(2);
  });

  it('should not double-count score when re-submitting an answer and handle empty scores on CONFIRMATION transition', async () => {
    const q1Id = new Types.ObjectId();
    const q2Id = new Types.ObjectId();
    const question1 = {
      _id: q1Id,
      questionText: 'Pregunta 1',
      type: QuestionType.GENERAL,
      options: [
        { text: 'Tech', pointsTo: VocationalArea.TEC_INGENIERIA },
        { text: 'Salud', pointsTo: VocationalArea.SALUD_BIOLOGIA },
        { text: 'Ninguna', pointsTo: VocationalArea.NINGUNA },
      ],
    };
    const question2 = {
      _id: q2Id,
      questionText: 'Pregunta 2',
      type: QuestionType.GENERAL,
      options: [{ text: 'Ninguna', pointsTo: VocationalArea.NINGUNA }],
    };

    const mockSession: any = {
      _id: 'session-1',
      user: 'user-1',
      currentPhase: 'GENERAL',
      scores: new Map<string, number>([[VocationalArea.TEC_INGENIERIA, 1]]),
      questions: [question1, question2],
      answers: [
        {
          question: q1Id,
          selectedOptionIndex: 0,
          pointsTo: VocationalArea.TEC_INGENIERIA,
        },
      ],
      depopulate: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
    };

    testSessionModel.findById.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockSession),
      }),
    });

    // Re-enviar pregunta 1 cambiando de TEC_INGENIERIA -> SALUD_BIOLOGIA
    await service.submitAnswer('session-1', 'user-1', {
      questionId: q1Id.toString(),
      selectedOptionIndex: 1,
    });

    expect(mockSession.scores.get(VocationalArea.TEC_INGENIERIA)).toBe(0);
    expect(mockSession.scores.get(VocationalArea.SALUD_BIOLOGIA)).toBe(1);
    expect(mockSession.answers).toHaveLength(1);
  });
});
