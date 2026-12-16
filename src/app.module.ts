import { Module } from '@nestjs/common';
import { ItemsModule } from './items/items.module.js';
import { ClaimsModule } from './claims/claims.module.js';

@Module({
  imports: [ItemsModule, ClaimsModule],
})
export class AppModule {}
