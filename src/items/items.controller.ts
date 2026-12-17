import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ItemsService } from './items.service.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { FindItemsQueryDto } from './dto/find-items-query.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UserRole } from '../auth/user.model.js';

interface AuthenticatedRequest {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
}

@Controller('items')
@UseGuards(JwtAuthGuard)
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  findAll(@Query() query: FindItemsQueryDto) {
    return this.itemsService.findAll(query);
  }

  @Get('mine')
  findMyItems(@Req() request: AuthenticatedRequest) {
    return this.itemsService.findMyItems(request.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.itemsService.findById(Number(id));
  }

  @Post()
  create(
    @Body() createItemDto: CreateItemDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.itemsService.create(
      createItemDto,
      request.user.userId,
    );
  }
}
