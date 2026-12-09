import { LedgerController } from './LedgerController';

export interface DashboardData {
  totalRecords: number;
  kgThisMonth: number;
  amountThisMonth: number;
  pendingAmount: number;
  activeFarmers: number;
  weekLabels: string[];
  weekKg: number[];
  weekAmount: number[];
  monthLabels: string[];
  monthKg: number[];
  monthAmount: number[];
  pendingByFarmer: Map<string, number>;
}

export class DashboardController {
  constructor(private readonly ledger: LedgerController) {}

  loadDashboard(): DashboardData {
    // Loading the master list here deliberately ensures the dashboard reads stored ledger records on open.
    const records = this.ledger.getRecords();
    const farmers = this.ledger.getFarmers(false);
    const today = new Date();
    const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const monthPrefix = todayText.substring(0, 7);
    const weekLabels: string[] = [];
    const weekKg: number[] = new Array(7).fill(0);
    const weekAmount: number[] = new Array(7).fill(0);
    const dayDates: string[] = [];
    for (let i = 0; i < 7; i += 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i);
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      dayDates.push(iso);
      weekLabels.push(date.toLocaleDateString('en-NP', { weekday: 'short', day: 'numeric' }));
    }
    const monthLabels: string[] = [];
    const monthKg: number[] = new Array(12).fill(0);
    const monthAmount: number[] = new Array(12).fill(0);
    const monthKeys: string[] = [];
    for (let i = 11; i >= 0; i -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthKeys.push(key);
      monthLabels.push(date.toLocaleDateString('en-NP', { month: 'short' }));
    }
    let kgThisMonth = 0;
    let amountThisMonth = 0;
    let pendingAmount = 0;
    for (let i = 0; i < records.length; i += 1) {
      const record = records[i];
      if (record.collectionDate.substring(0, 7) === monthPrefix) {
        kgThisMonth += record.weightKg;
        amountThisMonth += record.amount;
      }
      if (record.paymentStatus === 'PENDING') pendingAmount += record.amount;
      for (let d = 0; d < dayDates.length; d += 1) {
        if (record.collectionDate === dayDates[d]) {
          weekKg[d] += record.weightKg;
          weekAmount[d] += record.amount;
        }
      }
      const recordMonth = record.collectionDate.substring(0, 7);
      for (let m = 0; m < monthKeys.length; m += 1) {
        if (recordMonth === monthKeys[m]) {
          monthKg[m] += record.weightKg;
          monthAmount[m] += record.amount;
        }
      }
    }
    const pendingByFarmer = this.ledger.getPendingByFarmer();
    return {
      totalRecords: records.length,
      kgThisMonth,
      amountThisMonth,
      pendingAmount,
      activeFarmers: farmers.length,
      weekLabels,
      weekKg,
      weekAmount,
      monthLabels,
      monthKg,
      monthAmount,
      pendingByFarmer,
    };
  }
}
