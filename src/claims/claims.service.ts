import { Injectable, NotFoundException } from '@nestjs/common';
import { ItemsService } from '../items/items.service.js';

@Injectable()
export class ClaimsService {
    constructor(private readonly itemsService: ItemsService) {}

    checkItem(itemid:number){
        const item=this.itemsService.findById(itemid)
        if(!item){
            throw new NotFoundException("item not found")
        }
        return item
    }
}
