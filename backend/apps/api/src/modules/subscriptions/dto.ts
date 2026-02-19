
export class SubscriptionTopUpDto {
  productId: string;
  additionalBottleCount: number;
  paymentMethod: string; // 'CLICK', 'PAYME', 'CASH'
}
