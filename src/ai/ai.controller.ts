
import {
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

import { AiService } from './ai.service.js';
import { SuggestCategoryDto } from './dto/suggest-category.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@ApiTags('AI')
@ApiBearerAuth('JWT-auth')
@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-category')
  @ApiOperation({
    summary: 'Suggest an item category using AI',
  })
  suggestCategory(@Body() dto: SuggestCategoryDto) {
    return this.aiService.suggestCategory(dto.description);
  }
}
