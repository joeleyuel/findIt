
import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { CreateItemDto, ItemType } from './dto/create-item.dto.js';
import { FindItemsQueryDto } from './dto/find-items-query.dto.js';

export enum ItemStatus {
  AVAILABLE = 'available',
  CLAIMED = 'claimed',
}

export interface Item {
  id: number;
  name: string;
  description: string;
  type: ItemType;
  ownerId: number | null;
  status: ItemStatus;
  imageUrl?: string;
}

@Injectable()
export class ItemsService {
  private items: Item[] = [
    {
      id: 1,
      name: 'Black Wallet',
      description: 'A black leather wallet',
      type: ItemType.LOST,
      ownerId: null,
      status: ItemStatus.AVAILABLE,
    },
    {
      id: 2,
      name: 'Samsung Phone',
      description: 'A Samsung phone found near the library',
      type: ItemType.FOUND,
      ownerId: null,
      status: ItemStatus.AVAILABLE,
    },
  ];

  private nextId = 3;

  findAll(query: FindItemsQueryDto) {
    const filteredItems = this.items.filter((item) => {
      const matchesType = !query.type || item.type === query.type;

      const matchesKeyword =
        !query.keyword ||
        item.name.toLowerCase().includes(query.keyword.toLowerCase()) ||
        item.description.toLowerCase().includes(query.keyword.toLowerCase());

      return matchesType && matchesKeyword;
    });

    const sortBy = query.sortBy ?? 'id';
    const order = query.order ?? 'asc';

    const sortedItems = [...filteredItems].sort((a, b) => {
      const comparison =
        sortBy === 'name' ? a.name.localeCompare(b.name) : a.id - b.id;

      return order === 'asc' ? comparison : -comparison;
    });

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const startIndex = (page - 1) * limit;

    const data = sortedItems.slice(startIndex, startIndex + limit);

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

  findMyItems(userId: number): Item[] {
    return this.items.filter((item) => item.ownerId === userId);
  }

  findById(id: number): Item {
    const item = this.items.find((item) => item.id === id);

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    return item;
  }

  create(createItemDto: CreateItemDto, ownerId: number): Item {
    const newItem: Item = {
      id: this.nextId++,
      name: createItemDto.name,
      description: createItemDto.description,
      type: createItemDto.type,
      ownerId,
      status: ItemStatus.AVAILABLE,
    };

    this.items.push(newItem);

    return newItem;
  }

  assertCanUploadImage(itemId: number, userId: number): void {
    const item = this.findById(itemId);

    if (item.ownerId !== userId) {
      throw new ForbiddenException(
        'Only the user who reported this item can upload its image',
      );
    }
  }

  addImage(itemId: number, userId: number, imageUrl: string): Item {
    this.assertCanUploadImage(itemId, userId);

    const item = this.findById(itemId);
    item.imageUrl = imageUrl;

    return item;
  }

  markAsClaimed(itemId: number): Item {
    const item = this.findById(itemId);

    if (item.status === ItemStatus.CLAIMED) {
      throw new ConflictException('This item has already been claimed');
    }

    item.status = ItemStatus.CLAIMED;

    return item;
  }
}
