import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';

import { ItemsService } from './items.service.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { FindItemsQueryDto } from './dto/find-items-query.dto.js';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  findAll(@Query() query: FindItemsQueryDto) {
    return this.itemsService.findAll(query);
  }

  @Get('mine')
  findMyItems() {
    return [];
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.itemsService.findById(Number(id));
  }

  @Post()
  create(@Body() createItemDto: CreateItemDto) {
    return this.itemsService.create(createItemDto);
  }
}