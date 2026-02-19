import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto';
import { Order } from '@repo/database';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    findAll(req: any): Promise<Order[]>;
    create(req: any, createOrderDto: CreateOrderDto): Promise<Order>;
    cancel(req: any, id: string): Promise<Order>;
}
