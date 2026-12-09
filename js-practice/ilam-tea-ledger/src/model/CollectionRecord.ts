export type PaymentStatus = 'PENDING' | 'PAID';

export class CollectionRecord {
  constructor(
    public recordId: string,
    public farmerId: string,
    public farmerName: string,
    public collectionDate: string,
    public gradeCode: string,
    public weightKg: number,
    public ratePerKg: number,
    public amount: number,
    public note: string,
    public paymentStatus: PaymentStatus,
    public paidDate: string | null,
  ) {}
}
