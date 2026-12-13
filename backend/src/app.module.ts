import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { VocationalTestModule } from './vocational-test/vocational-test.module';
import { AiModule } from './ai/ai.module';
import { UniversitySearchModule } from './university-search/university-search.module';
import { SkillsDevelopmentModule } from './skills-development/skills-development.module';

@Module({
  imports: [
    // Carga variables de entorno (.env) globalmente
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting global: máximo 60 peticiones por minuto por IP
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000,
        limit: 60,
      },
    ]),

    // Conexión a MongoDB (usando la variable de .env) - configurado de forma asíncrona para obtener la URL desde ConfigService
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.get<string>('MONGO_URI');
        if (!uri) {
          throw new Error('MONGO_URI no está definida en las variables de entorno');
        }
        return { uri };
      },
    }),

    // Nuestros módulos de lógica
    UsersModule,
    AuthModule,
    VocationalTestModule,
    AiModule,
    UniversitySearchModule, 
    SkillsDevelopmentModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }