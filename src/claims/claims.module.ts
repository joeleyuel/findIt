import { Module } from '@nestjs/common';
import { ClaimsService } from './claims.service.js';
import { ItemsModule } from '../items/items.module.js';

@Module({
  imports: [ItemsModule],
  providers: [ClaimsService]
})
export class ClaimsModule {}
