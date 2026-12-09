import { FileStore } from '../repository/FileStore';
import { LedgerController } from './LedgerController';
import { AuthController } from './AuthController';
import { FarmerController } from './FarmerController';
import { GradeController } from './GradeController';
import { PaymentController } from './PaymentController';
import { DashboardController } from './DashboardController';

export class Application {
  readonly ledger: LedgerController;
  readonly auth: AuthController;
  readonly farmers: FarmerController;
  readonly grades: GradeController;
  readonly payments: PaymentController;
  readonly dashboard: DashboardController;

  constructor() {
    this.ledger = new LedgerController(new FileStore());
    this.auth = new AuthController(this.ledger);
    this.farmers = new FarmerController(this.ledger);
    this.grades = new GradeController(this.ledger);
    this.payments = new PaymentController(this.ledger);
    this.dashboard = new DashboardController(this.ledger);
  }
}
