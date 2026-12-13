import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

// Define una interfaz para la estructura esperada de la pregunta
export interface GeneratedQuestion {
    question: string;
    options: string[];
}

// Interfaz para el resultado de análisis
export interface AnalysisResult {
    profile: string;
    report: string; // Markdown general
    careers: {      // Array estructurado para las Cards
        name: string;
        duration: string;
        reason: string;
    }[];
}

export interface UniversityRecommendation {
    name: string;
    type: 'Pública' | 'Privada' | 'Instituto Técnico';
    city: string;
    summary: string;
    details: {
        years: string;
        admissionType: string; // Examen, Ingreso libre, etc.
        approxCost: string;    // Mensualidad o Matrícula
        ranking: string;       // Percepción local o ranking internacional
        employmentIndex: string; // Alto, Medio, Creciente
        curriculumHighlights: string[]; // Materias clave (Pensum resumen)
        description: string;   // Descripción larga de la IA
    };
}

export interface CourseRecommendation {
    title: string;
    platform: string; // Youtube, Coursera, Web, etc.
    type: 'Preuniversitario' | 'Fundamentos' | 'Habilidad Blanda';
    description: string;
    searchQuery: string; // Para generar el link de búsqueda si no hay URL directa
    difficulty: 'Básico' | 'Intermedio';
}

const QUESTIONS_JSON_SCHEMA = {
    type: 'array',
    items: {
        type: 'object',
        properties: {
            question: { type: 'string' },
            options: {
                type: 'array',
                items: { type: 'string' },
            },
        },
        required: ['question', 'options'],
    },
};

const ANALYSIS_JSON_SCHEMA = {
    type: 'object',
    properties: {
        profile: { type: 'string' },
        careers: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    duration: { type: 'string' },
                    reason: { type: 'string' },
                },
                required: ['name', 'duration', 'reason'],
            },
        },
        report: { type: 'string' },
    },
    required: ['profile', 'careers', 'report'],
};

const UNIVERSITIES_JSON_SCHEMA = {
    type: 'array',
    items: {
        type: 'object',
        properties: {
            name: { type: 'string' },
            type: {
                type: 'string',
                enum: ['Pública', 'Privada', 'Instituto Técnico'],
            },
            city: { type: 'string' },
            summary: { type: 'string' },
            details: {
                type: 'object',
                properties: {
                    years: { type: 'string' },
                    admissionType: { type: 'string' },
                    approxCost: { type: 'string' },
                    ranking: { type: 'string' },
                    employmentIndex: { type: 'string' },
                    curriculumHighlights: {
                        type: 'array',
                        items: { type: 'string' },
                    },
                    description: { type: 'string' },
                },
                required: [
                    'years',
                    'admissionType',
                    'approxCost',
                    'ranking',
                    'employmentIndex',
                    'curriculumHighlights',
                    'description',
                ],
            },
        },
        required: ['name', 'type', 'city', 'summary', 'details'],
    },
};

const COURSES_JSON_SCHEMA = {
    type: 'array',
    items: {
        type: 'object',
        properties: {
            title: { type: 'string' },
            platform: { type: 'string' },
            type: {
                type: 'string',
                enum: ['Preuniversitario', 'Fundamentos', 'Habilidad Blanda'],
            },
            description: { type: 'string' },
            searchQuery: { type: 'string' },
            difficulty: {
                type: 'string',
                enum: ['Básico', 'Intermedio'],
            },
        },
        required: ['title', 'platform', 'type', 'description', 'searchQuery', 'difficulty'],
    },
};

@Injectable()
export class AiService {
    private readonly genAI: GoogleGenAI;
    private readonly modelName: string;
    private readonly logger = new Logger(AiService.name);

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY no está definida en las variables de entorno');
        }
        this.genAI = new GoogleGenAI({ apiKey });
        // gemini-2.5-flash fue deprecado; usamos gemini-3.5-flash-lite por defecto (más rápido y económico, configurable vía GEMINI_MODEL)
        this.modelName = this.configService.get<string>('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
    }

    private async generateStructuredJson<T>(
        prompt: string,
        schema: Record<string, unknown>,
    ): Promise<T> {
        // gemini-3.5-flash-lite soporta 'minimal'; los modelos gemini-4-* requieren al menos 'low'
        const thinkingLevel = this.modelName.startsWith('gemini-4') ? 'low' : 'minimal';

        const interaction = await this.genAI.interactions.create({
            model: this.modelName,
            input: prompt,
            store: false,
            generation_config: {
                thinking_level: thinkingLevel,
            },
            response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema,
            },
        });

        const jsonText = interaction.output_text;
        if (!jsonText) {
            throw new Error('La IA devolvió una respuesta vacía.');
        }
        return JSON.parse(jsonText) as T;
    }

    /**
     * Genera preguntas vocacionales dinámicas según la fase y categoría.
     */
    async generateVocationalQuestions(
        count: number,
        type: string,
        category?: string,
    ): Promise<GeneratedQuestion[]> {
        try {
            let prompt = '';

            // INFO DE CONTEXTO PARA LA IA (Mapa de carreras Bolivia)
            const boliviaContext = `
USA ESTE CONTEXTO DE BOLIVIA PARA LA CATEGORÍA:
- TEC_INGENIERIA: Ing. de Sistemas/Informática/Software, Ing. Civil, Ing. Ambiental, Ing. Petrolera (Petróleo y Gas), Ing. Industrial, Ing. Mecatrónica, Ing. Minera, Ing. Eléctrica, Ing. Electrónica, Ing. Telecomunicaciones, Ing. Agronómica, Ing. Agroindustrial, Ing. de Alimentos, Ing. Química, Ing. de Energías Renovables, técnicos afines en sistemas, electrónica, electricidad, mecánica, construcción y agro.
- SALUD_BIOLOGIA: Medicina, Enfermería, Odontología, Farmacia/Bioquímica y Farmacia, Bioquímica, Biología, Fisioterapia y Kinesiología, Nutrición, Medicina Veterinaria y Zootecnia, Salud Pública y gestión en salud.
- ARTE_CREATIVIDAD: Diseño Gráfico, Diseño Digital/Multimedia, Arquitectura, Artes Plásticas y Visuales, Comunicación Audiovisual, Publicidad y Marketing, Música/Artes Musicales.
- SOCIAL_HUMANIDADES: Derecho, Psicología, Trabajo Social, Sociología, Comunicación Social, Ciencias de la Educación, Educación Inicial, Primaria y Secundaria (todas las especialidades de Normales/ESFM), Filosofía, Historia, Lengua y Literatura, Idiomas.
- NEGOCIOS_ECONOMIA: Administración de Empresas, Administración de Negocios, Ingeniería Comercial, Economía, Ingeniería Financiera, Contaduría Pública, Auditoría, Comercio Exterior/Comercio Internacional, Negocios Internacionales, Marketing y Gestión Comercial.
`;

            if (type === 'GENERAL') {
                return [];
            } else if (type === 'SPECIFIC' && category) {
                prompt = `
Genera ${count} preguntas de opción múltiple (con 4 opciones) para un estudiante de secundaria en Bolivia.
Categoría: **${category}**.
${boliviaContext}

Objetivo: Medir interés real en las actividades diarias de estas carreras, NO conocimientos técnicos.
Estilo: "¿Te gustaría hacer X?", "¿Te ves trabajando en Y?". Evita jerga compleja.
Asegúrate de que las 4 opciones sean distintas actividades o niveles de agrado, NO "Sí/No".
`;
            } else if (type === 'CONFIRMATION' && category) {
                prompt = `
Genera ${count} preguntas para diferenciar SUB-ÁREAS dentro de: **${category}**.
${boliviaContext}

Objetivo: Saber si el estudiante prefiere, por ejemplo, Ingeniería Civil vs Sistemas (si es TEC) y otras opciones similares, o Medicina vs Veterinaria (si es SALUD).
Cada pregunta debe ser un dilema de preferencia con 4 opciones claras de distintas subáreas.
`;
            } else {
                return [];
            }

            return await this.generateStructuredJson<GeneratedQuestion[]>(
                prompt,
                QUESTIONS_JSON_SCHEMA,
            );
        } catch (error) {
            this.logger.error(`Error generando preguntas (${type} - ${category}):`, error);
            return [];
        }
    }

    /**
     * Analiza respuestas del test y devuelve estructura para Cards y reporte Markdown.
     */
    async analyzeTestResults(answersJson: string): Promise<AnalysisResult> {
        this.logger.log(`Iniciando análisis vocacional con IA (${this.modelName})...`);

        const prompt = `
Actúa como un orientador vocacional experto en Bolivia.
Analiza mis respuestas y genera un perfil profesional.

**Contexto:** Carreras reales en Bolivia (Universitarias o Técnicas).

**Entrada (Respuestas):**
${answersJson}

**Requisitos de contenido:**
- "profile": Título corto del perfil (Ej. Innovador Tecnológico)
- "careers": Exactamente 3 carreras recomendadas con "name", "duration" (Ej. 5 años - UMSA) y "reason" breve.
- "report": Texto en Markdown con: 1. Tus Superpoderes (puntos fuertes), 2. Tu Reto (áreas de mejora). Sé breve y motivador.
`;

        try {
            const analysis = await this.generateStructuredJson<AnalysisResult>(
                prompt,
                ANALYSIS_JSON_SCHEMA,
            );

            if (!analysis.profile || !analysis.careers || analysis.careers.length === 0) {
                throw new Error('Respuesta de la IA incompleta.');
            }
            return analysis;
        } catch (error: any) {
            this.logger.error('Falla API Gemini en Análisis:', error?.message || error);
            throw new Error('Fallo en la comunicación con el modelo de IA.');
        }
    }

    async getUniversityRecommendations(
        careerName: string,
        region: string = 'Nacional',
    ): Promise<UniversityRecommendation[]> {
        this.logger.log(`Buscando universidades para: ${careerName} en ${region}`);

        const normalizedRegion = region.trim().toLowerCase();
        const isNational =
            normalizedRegion === 'nacional' ||
            normalizedRegion === 'bolivia' ||
            normalizedRegion === 'nacional (bolivia)';

        const regionContext = isNational
            ? 'en toda Bolivia (prioriza las mejores del país).'
            : `específicamente en el departamento de **${region}** o ciudades muy cercanas. Si no hay buenas opciones ahí, sugiere las mejores del país indicando que son de otro lugar.`;

        const prompt = `
Actúa como un experto en educación superior en **Bolivia**.
El usuario quiere estudiar: **"${careerName}"**.

Recomienda las 6 mejores opciones (Universidades Públicas, Privadas o Institutos Técnicos) en ${regionContext} para esta carrera específica.

Provee información detallada y realista (duración, admisión como Examen de Disp./PSA/Ingreso Libre, costo aproximado en Bs., ranking local, índice de empleo, 5 materias clave en curriculumHighlights y descripción del enfoque). Si la carrera es técnica, prioriza institutos. Si es académica, universidades.
`;

        try {
            return await this.generateStructuredJson<UniversityRecommendation[]>(
                prompt,
                UNIVERSITIES_JSON_SCHEMA,
            );
        } catch (error) {
            this.logger.error('Error buscando universidades:', error);
            return [];
        }
    }

    async getSkillRecommendations(careerName: string): Promise<CourseRecommendation[]> {
        this.logger.log(`Buscando cursos para: ${careerName} en contexto Bolivia`);

        const prompt = `
Actúa como un tutor educativo experto en Bolivia.
El estudiante quiere prepararse para la carrera: **"${careerName}"**.

Recomienda 30 recursos educativos GRATUITOS (Cursos, Canales de YouTube, Listas de reproducción, Khan Academy, Web) para empezar a prepararse.

**Contexto Bolivia:**
1. Prioriza contenido **PREUNIVERSITARIO** (Matemáticas, Física, Química, Lenguaje) necesario para exámenes de ingreso (PSA, Pre-facultativos) de universidades públicas (UMSA, UAGRM, UMSS, USFX).
2. Incluye cursos de **Fundamentos** de la carrera.
3. Incluye alguna **Habilidad Blanda** o herramienta digital necesaria.
4. En "searchQuery" provee el término exacto para buscar el recurso en YouTube o Google.
`;

        try {
            return await this.generateStructuredJson<CourseRecommendation[]>(
                prompt,
                COURSES_JSON_SCHEMA,
            );
        } catch (error) {
            this.logger.error('Error buscando cursos:', error);
            return [];
        }
    }
}
