import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TestSession } from '../vocational-test/schemas/test-session.schema';
import { AiService, UniversityRecommendation } from '../ai/ai.service';

@Injectable()
export class UniversitySearchService {
    private readonly logger = new Logger(UniversitySearchService.name);

    constructor(
        @InjectModel(TestSession.name) private testSessionModel: Model<TestSession>,
        private aiService: AiService,
    ) { }

    private normalizeRegionKey(region: string): string {
        const clean = (region || 'Nacional').trim().toLowerCase();
        if (clean === 'bolivia' || clean === 'nacional (bolivia)' || clean === 'nacional') {
            return 'nacional';
        }
        return clean.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    async getRecommendationsForUser(
        userId: string,
        region: string = 'Nacional',
    ): Promise<{ career: string; recommendations: UniversityRecommendation[]; cached?: boolean }> {
        this.logger.log(`Buscando universidades para usuario: ${userId} en ${region}`);

        // 1. Buscar el último test completado del usuario
        const lastSession = await this.testSessionModel
            .findOne({ user: userId, isCompleted: true })
            .sort({ createdAt: -1 })
            .exec();

        if (!lastSession || !lastSession.recommendedCareers || lastSession.recommendedCareers.length === 0) {
            throw new NotFoundException('No se encontró un test vocacional completado. Por favor realiza el test primero.');
        }

        const targetCareer = lastSession.selectedCareer || lastSession.recommendedCareers[0].name;
        const regionKey = this.normalizeRegionKey(region);

        // 2. Devolver caché por región si ya fue consultado para esta sesión/carrera
        const cachedByRegion = lastSession.savedUniversitiesByRegion?.[regionKey];
        if (Array.isArray(cachedByRegion) && cachedByRegion.length > 0) {
            this.logger.log(`Devolviendo universidades en caché para ${targetCareer} (${regionKey}).`);
            return {
                career: targetCareer,
                recommendations: cachedByRegion as UniversityRecommendation[],
                cached: true,
            };
        }

        this.logger.log(`Consultando IA para carrera: ${targetCareer} (${region})`);
        const recommendations = await this.aiService.getUniversityRecommendations(targetCareer, region);

        // 3. Guardar en caché por región y mantener savedUniversities para las métricas del dashboard
        if (recommendations.length > 0) {
            await this.testSessionModel.findByIdAndUpdate(
                lastSession._id,
                {
                    $set: {
                        savedUniversities: recommendations,
                        [`savedUniversitiesByRegion.${regionKey}`]: recommendations,
                    },
                },
            ).exec();
        }

        return {
            career: targetCareer,
            recommendations,
            cached: false,
        };
    }
}
