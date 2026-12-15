
import { Injectable,NotFoundException } from '@nestjs/common';
import { CreateItemDto, ItemType } from './dto/create-item.dto.js';
import { FindItemsQueryDto } from './dto/find-items-query.dto.js';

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


findAll(query: FindItemsQueryDto) {
  //  Filter by item type and keyword
  const filteredItems = this.items.filter((item) => {
    const matchesType = !query.type || item.type === query.type;

    const matchesKeyword =
      !query.keyword ||
      item.name.toLowerCase().includes(query.keyword.toLowerCase()) ||
      item.description.toLowerCase().includes(query.keyword.toLowerCase());

    return matchesType && matchesKeyword;
  });

  //  Set default sorting options
  const sortBy = query.sortBy ?? 'id';
  const order = query.order ?? 'asc';

  //  Sort the filtered results
  const sortedItems = [...filteredItems].sort((a, b) => {
    const comparison =
      sortBy === 'name'
        ? a.name.localeCompare(b.name)
        : a.id - b.id;

    return order === 'asc' ? comparison : -comparison;
  });

  //  Set pagination defaults
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;

  //  Calculate which items belong to this page
  const startIndex = (page - 1) * limit;
  const data = sortedItems.slice(startIndex, startIndex + limit);

  //  Return results and pagination information
  return {
    data,
    meta: {
      total: filteredItems.length,
      page,
      limit,
      totalPages: Math.ceil(filteredItems.length / limit),
    },
  };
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
