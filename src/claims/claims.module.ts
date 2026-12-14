import { Module } from '@nestjs/common';
import { ClaimsService } from './claims.service.js';
import { ItemsModule } from '../items/items.module.js';
import { ClaimsController } from './claims.controller.js';

@Module({
  imports: [ItemsModule],
  providers: [ClaimsService],
  controllers: [ClaimsController]
})
export class ClaimsModule {}
