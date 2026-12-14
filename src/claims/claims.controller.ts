import { Controller, Get, Param, ParseIntPipe} from '@nestjs/common';
import { ClaimsService } from './claims.service.js';

@Controller('items/:itemId/claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Get()
  findClaims(@Param('itemId',ParseIntPipe) itemId: number) {
    return this.claimsService.checkItem(itemId)
  }
}