import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  /** Unauthenticated liveness probe: GET /api/health */
  @Get('health')
  health() {
    return { status: 'ok', service: 'zanzibar-admin-api', time: new Date().toISOString() };
  }
}
