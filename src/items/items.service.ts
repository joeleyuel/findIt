
import { Injectable,NotFoundException } from '@nestjs/common';
import { CreateItemDto, ItemType } from './dto/create-item.dto.js';

export interface Item {
  id: number;
  name: string;
  description: string;
  type: ItemType;
}

@Injectable()
export class ItemsService {
  private items: Item[] = [
    {
      id: 1,
      name: 'Black Wallet',
      description: 'A black leather wallet',
      type: ItemType.LOST,
    },
    {
      id: 2,
      name: 'Samsung Phone',
      description: 'A Samsung phone found near the library',
      type: ItemType.FOUND,
    },
  ];

  private nextId = 3;

  findAll(): Item[] {
    return this.items;
  }

  findById(id: number): Item  {
    const item= this.items.find((item) => item.id === id);

    if(!item){
        throw new NotFoundException('Item not found');
    }
    return item
  }

  create(createItemDto: CreateItemDto): Item {
    const newItem: Item = {
      id: this.nextId++,
      ...createItemDto,
    };

    this.items.push(newItem);

    return newItem;
  }
}
