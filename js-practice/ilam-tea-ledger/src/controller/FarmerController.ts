import { Farmer } from '../model/Farmer';
import { LedgerController, type ActionResult } from './LedgerController';

export class FarmerController {
  constructor(private readonly ledger: LedgerController) {}
  list(includeInactive = true): Farmer[] { return this.ledger.getFarmers(includeInactive); }
  get(farmerId: string): Farmer | undefined { return this.ledger.findFarmer(farmerId); }
  add(input: { fullName: string; phone: string; village: string; pin: string }): ActionResult<Farmer> { return this.ledger.addFarmer(input); }
  edit(farmerId: string, input: { fullName: string; phone: string; village: string; pin: string }): ActionResult<Farmer> { return this.ledger.updateFarmer(farmerId, input); }
  deactivate(farmerId: string): ActionResult { return this.ledger.deactivateFarmer(farmerId); }
}
