import { Controller, Get, Optional } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Connection } from 'mongoose';
import { AppService } from './app.service';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    @Optional() @InjectConnection() private readonly connection?: Connection,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @SkipThrottle()
  @Get('health')
  @ApiOperation({ summary: 'Verifica el estado del servidor y la conexión a MongoDB' })
  @ApiResponse({ status: 200, description: 'Estado del servicio.' })
  getHealth() {
    const dbReadyState = this.connection?.readyState;
    const database = dbReadyState === 1 ? 'connected' : 'disconnected';
    return {
      status: 'ok',
      database,
      timestamp: new Date().toISOString(),
    };
  }
}
