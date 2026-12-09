import { Grade } from '../model/Grade';
import { LedgerController, type ActionResult } from './LedgerController';

export class GradeController {
  constructor(private readonly ledger: LedgerController) {}
  list(): Grade[] { return this.ledger.getGrades(); }
  get(gradeCode: string): Grade | undefined { return this.ledger.findGrade(gradeCode); }
  add(input: { gradeCode: string; name: string; ratePerKg: string | number; description: string }): ActionResult<Grade> { return this.ledger.addGrade(input); }
  edit(originalCode: string, input: { gradeCode: string; name: string; ratePerKg: string | number; description: string }): ActionResult<Grade> { return this.ledger.updateGrade(originalCode, input); }
}
