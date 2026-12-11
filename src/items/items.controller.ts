
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ItemsService } from './items.service.js';
import { CreateItemDto } from './dto/create-item.dto.js';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  findAll() {
    return this.itemsService.findAll();
  }

  @Get('mine')
  findMyItems() {
    return [];
  }


  @Get(':id')
  findOne(@Param('id') id:string){
    return this.itemsService.findById(Number(id))

  }

  @Post()
  create(@Body() createItemDto: CreateItemDto) {
    return this.itemsService.create(createItemDto);
  }
}
