import { CollectionRecord } from '../model/CollectionRecord';
import { Validator } from '../validation/Validator';
import { LedgerController, type ActionResult } from './LedgerController';

export class PaymentController {
  constructor(private readonly ledger: LedgerController) {}
  pendingRecords(farmerId?: string): CollectionRecord[] { return this.ledger.getPendingRecords(farmerId); }
  pendingByFarmer(): Map<string, number> { return this.ledger.getPendingByFarmer(); }
  markPaid(recordId: string): ActionResult { return this.ledger.markRecordPaid(recordId, Validator.toDateString(new Date())); }
  markFarmerPaid(farmerId: string): ActionResult { return this.ledger.markFarmerPendingPaid(farmerId, Validator.toDateString(new Date())); }
}
