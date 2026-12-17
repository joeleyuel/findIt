import { Module } from '@nestjs/common';
import { ClaimsService } from './claims.service.js';
import { ItemsModule } from '../items/items.module.js';
import { ClaimsController } from './claims.controller.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [ItemsModule, NotificationsModule],
  providers: [ClaimsService, RolesGuard],
  controllers: [ClaimsController],
})
export class ClaimsModule {}
