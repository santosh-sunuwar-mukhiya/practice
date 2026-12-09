import { Farmer } from '../model/Farmer';
import { Grade } from '../model/Grade';
import { CollectionRecord } from '../model/CollectionRecord';
import { RecentQueue } from '../dsa/structures/RecentQueue';
import { UndoStack } from '../dsa/structures/UndoStack';
import { MergeSort } from '../dsa/algorithms/MergeSort';
import { BubbleSort } from '../dsa/algorithms/BubbleSort';
import { BinarySearch } from '../dsa/algorithms/BinarySearch';
import { LinearSearch } from '../dsa/algorithms/LinearSearch';
import { FileStore } from '../repository/FileStore';
import { Validator, type ValidationErrors } from '../validation/Validator';

const STORE_KEY = 'ilam-tea-leaf-collection-ledger:v1';

export interface StoreSnapshot {
  farmers: Farmer[];
  grades: Grade[];
  records: CollectionRecord[];
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  errors?: ValidationErrors;
  value?: T;
  storageError?: boolean;
}

export interface InspectorResult {
  algorithm: string;
  n: number;
  comparisons: number;
  swapsMoves: number;
  timeMs: number;
}

export type SortField = 'amount' | 'weightKg' | 'collectionDate' | 'farmerName';
export type SortDirection = 'asc' | 'desc';
export type SortAlgorithm = 'MergeSort' | 'BubbleSort';

interface UndoSnapshot {
  action: 'DELETE' | 'EDIT';
  record: CollectionRecord;
  index: number;
}

function copyFarmer(item: Farmer): Farmer {
  return new Farmer(item.farmerId, item.fullName, item.phone, item.village, item.joinedDate, item.pin, item.active);
}
function copyGrade(item: Grade): Grade {
  return new Grade(item.gradeCode, item.name, item.ratePerKg, item.description);
}
function copyRecord(item: CollectionRecord): CollectionRecord {
  return new CollectionRecord(item.recordId, item.farmerId, item.farmerName, item.collectionDate, item.gradeCode, item.weightKg, item.ratePerKg, item.amount, item.note, item.paymentStatus, item.paidDate);
}

export class LedgerController {
  private farmers: Farmer[] = [];
  private grades: Grade[] = [];
  private records: CollectionRecord[] = [];
  private readonly recentQueue = new RecentQueue<CollectionRecord>(5);
  private readonly undoStack = new UndoStack<UndoSnapshot>();
  private readonly farmersById = new Map<string, Farmer>();
  private readonly gradesByKey = new Map<string, Grade>();
  private nextRecordNumber = 1;
  private nextFarmerNumber = 1;
  private loadError: string | null = null;
  private lastStorageError = false;

  constructor(private readonly store: FileStore) {
    this.loadFromStore();
  }

  private loadFromStore(): void {
    try {
      const saved = this.store.read<StoreSnapshot>(STORE_KEY);
      if (saved === null) {
        this.seedData();
        this.rebuildIndexesAndQueue();
        this.persist();
        return;
      }
      if (!saved || !Array.isArray(saved.farmers) || !Array.isArray(saved.grades) || !Array.isArray(saved.records)) {
        throw new Error('The saved ledger structure is invalid.');
      }
      this.farmers = [];
      for (let i = 0; i < saved.farmers.length; i += 1) {
        const f = saved.farmers[i];
        this.farmers.push(new Farmer(f.farmerId, f.fullName, f.phone, f.village, f.joinedDate, f.pin, f.active));
      }
      this.grades = [];
      for (let i = 0; i < saved.grades.length; i += 1) {
        const g = saved.grades[i];
        this.grades.push(new Grade(g.gradeCode, g.name, Number(g.ratePerKg), g.description));
      }
      this.records = [];
      for (let i = 0; i < saved.records.length; i += 1) {
        const r = saved.records[i];
        this.records.push(new CollectionRecord(r.recordId, r.farmerId, r.farmerName, r.collectionDate, r.gradeCode, Number(r.weightKg), Number(r.ratePerKg), Number(r.amount), r.note ?? '', r.paymentStatus, r.paidDate ?? null));
      }
      this.rebuildIndexesAndQueue();
      this.findNextIds();
    } catch (error) {
      // Java equivalent: IOException while opening/parsing the persisted data file.
      this.loadError = 'Saved data was corrupt or unreadable. Seed data has been loaded instead.';
      this.seedData();
      this.rebuildIndexesAndQueue();
      this.persist();
    }
  }

  private seedData(): void {
    const today = new Date();
    const todayText = Validator.toDateString(today);
    this.farmers = [
      new Farmer('F001', 'Nima Rai', '9812345001', 'Kanyam', '2026-03-12', '1234', true),
      new Farmer('F002', 'Sangita Limbu', '9812345002', 'Fikkal', '2026-03-18', '2468', true),
      new Farmer('F003', 'Kiran Subba', '9812345003', 'Shree Antu', '2026-04-02', '1357', true),
      new Farmer('F004', 'Maya Tamang', '9812345004', 'Pashupatinagar', '2026-04-17', '4321', true),
      new Farmer('F005', 'Bikash Gurung', '9812345005', 'Mai Pokhari', '2026-05-06', '5678', true),
      new Farmer('F006', 'Anita Sunuwar', '9812345006', 'Ilam Bazaar', '2026-05-14', '8080', true),
    ];
    this.grades = [
      new Grade('A', 'Fine', 55, 'Two leaves and a bud; tender, premium leaf.'),
      new Grade('B', 'Medium', 42, 'Well-formed leaf with moderate tenderness.'),
      new Grade('C', 'Coarse', 30, 'Mature leaf accepted at the standard coarse rate.'),
    ];
    const farmerCycle = [0, 1, 2, 3, 4, 5, 1, 3, 0, 4];
    const gradeCycle = ['A', 'B', 'C', 'A', 'B', 'A', 'C', 'B'];
    const weights = [12.5, 18, 7.5, 26, 34.5, 9, 42, 15.5, 21, 5.5, 30, 11];
    this.records = [];
    for (let i = 0; i < 40; i += 1) {
      const farmer = this.farmers[farmerCycle[i % farmerCycle.length]];
      const gradeCode = gradeCycle[(i * 3 + Math.floor(i / 4)) % gradeCycle.length];
      let grade = this.grades[0];
      for (let g = 0; g < this.grades.length; g += 1) if (this.grades[g].gradeCode === gradeCode) grade = this.grades[g];
      const ageDays = (i * 7 + (i % 4) * 2) % 56;
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ageDays);
      const collectionDate = Validator.toDateString(date);
      const weightKg = weights[(i * 5 + 2) % weights.length];
      const paid = i % 5 !== 0 && i % 3 !== 0;
      const paidDate = paid ? Validator.toDateString(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)) : null;
      this.records.push(new CollectionRecord(
        `R${String(i + 1).padStart(4, '0')}`,
        farmer.farmerId,
        farmer.fullName,
        collectionDate,
        gradeCode,
        weightKg,
        grade.ratePerKg,
        Number((weightKg * grade.ratePerKg).toFixed(2)),
        i % 4 === 0 ? 'Morning delivery' : i % 7 === 0 ? 'Rain-affected batch' : '',
        paid ? 'PAID' : 'PENDING',
        paid ? (paidDate && paidDate <= todayText ? paidDate : collectionDate) : null,
      ));
    }
    this.nextRecordNumber = 41;
    this.nextFarmerNumber = 7;
  }

  private rebuildIndexesAndQueue(): void {
    this.farmersById.clear();
    for (let i = 0; i < this.farmers.length; i += 1) this.farmersById.set(this.farmers[i].farmerId, this.farmers[i]);
    this.gradesByKey.clear();
    for (let i = 0; i < this.grades.length; i += 1) {
      this.gradesByKey.set(`code:${this.grades[i].gradeCode.toLowerCase()}`, this.grades[i]);
      this.gradesByKey.set(`name:${this.grades[i].name.toLowerCase()}`, this.grades[i]);
    }
    for (let i = 0; i < this.records.length; i += 1) {
      if (this.recentQueue.size() < 5) this.recentQueue.enqueue(this.records[i]);
      else { this.recentQueue.dequeue(); this.recentQueue.enqueue(this.records[i]); }
    }
  }

  private findNextIds(): void {
    let maxRecord = 0;
    let maxFarmer = 0;
    for (let i = 0; i < this.records.length; i += 1) {
      const number = Number(this.records[i].recordId.substring(1));
      if (number > maxRecord) maxRecord = number;
    }
    for (let i = 0; i < this.farmers.length; i += 1) {
      const number = Number(this.farmers[i].farmerId.substring(1));
      if (number > maxFarmer) maxFarmer = number;
    }
    this.nextRecordNumber = maxRecord + 1;
    this.nextFarmerNumber = maxFarmer + 1;
  }

  private refreshRecentQueue(): void {
    while (this.recentQueue.size() > 0) this.recentQueue.dequeue();
    const start = Math.max(0, this.records.length - 5);
    for (let i = start; i < this.records.length; i += 1) this.recentQueue.enqueue(this.records[i]);
  }

  private persist(): boolean {
    try {
      this.refreshRecentQueue();
      this.store.write<StoreSnapshot>(STORE_KEY, { farmers: this.farmers, grades: this.grades, records: this.records });
      this.lastStorageError = false;
      return true;
    } catch (error) {
      // Java equivalent: IOException while writing the ledger file.
      this.lastStorageError = true;
      return false;
    }
  }

  consumeLoadError(): string | null {
    const message = this.loadError;
    this.loadError = null;
    return message;
  }

  hasStorageError(): boolean { return this.lastStorageError; }
  getStorageErrorMessage(): string { return "Couldn't save — your last change was not stored"; }

  getFarmers(includeInactive = true): Farmer[] {
    const output: Farmer[] = [];
    for (let i = 0; i < this.farmers.length; i += 1) {
      if (includeInactive || this.farmers[i].active) output.push(copyFarmer(this.farmers[i]));
    }
    return output;
  }
  getGrades(): Grade[] {
    const output: Grade[] = [];
    for (let i = 0; i < this.grades.length; i += 1) output.push(copyGrade(this.grades[i]));
    return output;
  }
  getRecords(): CollectionRecord[] {
    const output: CollectionRecord[] = [];
    for (let i = 0; i < this.records.length; i += 1) output.push(copyRecord(this.records[i]));
    return output;
  }
  getRecentRecords(): CollectionRecord[] {
    const items = this.recentQueue.toArray();
    const output: CollectionRecord[] = [];
    for (let i = items.length - 1; i >= 0; i -= 1) output.push(copyRecord(items[i]));
    return output;
  }
  getUndoCount(): number { return this.undoStack.size(); }
  findFarmer(farmerId: string): Farmer | undefined {
    const farmer = this.farmersById.get(farmerId.toUpperCase());
    return farmer ? copyFarmer(farmer) : undefined;
  }
  findGrade(gradeCode: string): Grade | undefined {
    const grade = this.gradesByKey.get(`code:${gradeCode.toLowerCase()}`);
    return grade ? copyGrade(grade) : undefined;
  }
  getFarmerMap(): Map<string, Farmer> {
    const map = new Map<string, Farmer>();
    for (let i = 0; i < this.farmers.length; i += 1) map.set(this.farmers[i].farmerId, copyFarmer(this.farmers[i]));
    return map;
  }
  getGradeMap(): Map<string, Grade> {
    const map = new Map<string, Grade>();
    for (let i = 0; i < this.grades.length; i += 1) map.set(this.grades[i].gradeCode, copyGrade(this.grades[i]));
    return map;
  }
  getFarmerUsers(): Array<{ username: string; password: string; farmerId: string }> {
    const users: Array<{ username: string; password: string; farmerId: string }> = [];
    for (let i = 0; i < this.farmers.length; i += 1) users.push({ username: this.farmers[i].farmerId, password: this.farmers[i].pin, farmerId: this.farmers[i].farmerId });
    return users;
  }

  addRecord(input: { farmerId: string; collectionDate: string; gradeCode: string; weightKg: string | number; note: string }): ActionResult<CollectionRecord> {
    const errors = Validator.validateCollection(input);
    const farmer = this.farmersById.get(input.farmerId.toUpperCase());
    const grade = this.gradesByKey.get(`code:${input.gradeCode.toLowerCase()}`);
    if (!farmer || !farmer.active) errors.farmerId = 'Farmer must exist and be active.';
    if (!grade) errors.gradeCode = 'Selected grade does not exist.';
    if (Object.keys(errors).length > 0 || !farmer || !grade) return { ok: false, errors, message: 'Please correct the highlighted fields.' };
    const weight = Number(input.weightKg);
    const record = new CollectionRecord(`R${String(this.nextRecordNumber).padStart(4, '0')}`, farmer.farmerId, farmer.fullName, input.collectionDate, grade.gradeCode, weight, grade.ratePerKg, Number((weight * grade.ratePerKg).toFixed(2)), input.note.trim(), 'PENDING', null);
    this.nextRecordNumber += 1;
    this.records.push(record);
    this.recentQueue.enqueue(record);
    const stored = this.persist();
    return { ok: true, value: copyRecord(record), storageError: !stored, message: stored ? 'Collection record added.' : this.getStorageErrorMessage() };
  }

  updateRecord(recordId: string, input: { farmerId: string; collectionDate: string; gradeCode: string; weightKg: string | number; note: string }): ActionResult<CollectionRecord> {
    const errors = Validator.validateCollection(input);
    const farmer = this.farmersById.get(input.farmerId.toUpperCase());
    const grade = this.gradesByKey.get(`code:${input.gradeCode.toLowerCase()}`);
    if (!farmer || !farmer.active) errors.farmerId = 'Farmer must exist and be active.';
    if (!grade) errors.gradeCode = 'Selected grade does not exist.';
    if (Object.keys(errors).length > 0 || !farmer || !grade) return { ok: false, errors, message: 'Please correct the highlighted fields.' };
    for (let i = 0; i < this.records.length; i += 1) {
      if (this.records[i].recordId === recordId) {
        const previous = copyRecord(this.records[i]);
        this.undoStack.push({ action: 'EDIT', record: previous, index: i });
        const weight = Number(input.weightKg);
        const updated = new CollectionRecord(recordId, farmer.farmerId, farmer.fullName, input.collectionDate, grade.gradeCode, weight, grade.ratePerKg, Number((weight * grade.ratePerKg).toFixed(2)), input.note.trim(), previous.paymentStatus, previous.paidDate);
        this.records[i] = updated;
        const stored = this.persist();
        return { ok: true, value: copyRecord(updated), storageError: !stored, message: stored ? 'Collection record updated. Undo is available.' : this.getStorageErrorMessage() };
      }
    }
    return { ok: false, message: 'Collection record was not found.' };
  }

  deleteRecord(recordId: string): ActionResult {
    for (let i = 0; i < this.records.length; i += 1) {
      if (this.records[i].recordId === recordId) {
        this.undoStack.push({ action: 'DELETE', record: copyRecord(this.records[i]), index: i });
        for (let j = i; j < this.records.length - 1; j += 1) this.records[j] = this.records[j + 1];
        this.records.length -= 1;
        const stored = this.persist();
        return { ok: true, storageError: !stored, message: stored ? 'Record deleted. Undo is available.' : this.getStorageErrorMessage() };
      }
    }
    return { ok: false, message: 'Collection record was not found.' };
  }

  undo(): ActionResult {
    const snapshot = this.undoStack.pop();
    if (!snapshot) return { ok: false, message: 'There is nothing to undo.' };
    if (snapshot.action === 'DELETE') {
      const index = Math.min(snapshot.index, this.records.length);
      this.records.splice(index, 0, copyRecord(snapshot.record));
    } else if (snapshot.index < this.records.length) {
      this.records[snapshot.index] = copyRecord(snapshot.record);
    } else {
      this.records.push(copyRecord(snapshot.record));
    }
    const stored = this.persist();
    return { ok: true, storageError: !stored, message: stored ? 'Last edit/delete was undone.' : this.getStorageErrorMessage() };
  }

  addFarmer(input: { fullName: string; phone: string; village: string; pin: string }): ActionResult<Farmer> {
    const errors = Validator.validateFarmer(input);
    for (let i = 0; i < this.farmers.length; i += 1) if (this.farmers[i].phone === input.phone.trim()) errors.phone = 'This phone number is already registered.';
    if (Object.keys(errors).length > 0) return { ok: false, errors, message: 'Please correct the highlighted fields.' };
    const farmer = new Farmer(`F${String(this.nextFarmerNumber).padStart(3, '0')}`, input.fullName.trim(), input.phone.trim(), input.village.trim(), Validator.toDateString(new Date()), input.pin.trim(), true);
    this.nextFarmerNumber += 1;
    this.farmers.push(farmer);
    this.farmersById.set(farmer.farmerId, farmer);
    const stored = this.persist();
    return { ok: true, value: copyFarmer(farmer), storageError: !stored, message: stored ? 'Farmer registered.' : this.getStorageErrorMessage() };
  }

  updateFarmer(farmerId: string, input: { fullName: string; phone: string; village: string; pin: string }): ActionResult<Farmer> {
    const errors = Validator.validateFarmer(input);
    for (let i = 0; i < this.farmers.length; i += 1) if (this.farmers[i].phone === input.phone.trim() && this.farmers[i].farmerId !== farmerId) errors.phone = 'This phone number is already registered.';
    if (Object.keys(errors).length > 0) return { ok: false, errors, message: 'Please correct the highlighted fields.' };
    for (let i = 0; i < this.farmers.length; i += 1) {
      if (this.farmers[i].farmerId === farmerId) {
        const updated = new Farmer(farmerId, input.fullName.trim(), input.phone.trim(), input.village.trim(), this.farmers[i].joinedDate, input.pin.trim(), this.farmers[i].active);
        this.farmers[i] = updated;
        this.farmersById.set(farmerId, updated);
        // Keep historical collection names unchanged; they are a record-time snapshot.
        const stored = this.persist();
        return { ok: true, value: copyFarmer(updated), storageError: !stored, message: stored ? 'Farmer details updated.' : this.getStorageErrorMessage() };
      }
    }
    return { ok: false, message: 'Farmer was not found.' };
  }

  deactivateFarmer(farmerId: string): ActionResult {
    const farmer = this.farmersById.get(farmerId);
    if (!farmer) return { ok: false, message: 'Farmer was not found.' };
    farmer.active = false;
    const stored = this.persist();
    return { ok: true, storageError: !stored, message: stored ? 'Farmer deactivated.' : this.getStorageErrorMessage() };
  }

  addGrade(input: { gradeCode: string; name: string; ratePerKg: string | number; description: string }): ActionResult<Grade> {
    const errors = Validator.validateGrade(input);
    const codeKey = `code:${input.gradeCode.trim().toLowerCase()}`;
    const nameKey = `name:${input.name.trim().toLowerCase()}`;
    if (this.gradesByKey.has(codeKey)) errors.gradeCode = 'A grade with this code already exists.';
    if (this.gradesByKey.has(nameKey)) errors.name = 'A grade with this name already exists.';
    if (Object.keys(errors).length > 0) return { ok: false, errors, message: 'Please correct the highlighted fields.' };
    const grade = new Grade(input.gradeCode.trim().toUpperCase(), input.name.trim(), Number(input.ratePerKg), input.description.trim());
    this.grades.push(grade);
    this.gradesByKey.set(`code:${grade.gradeCode.toLowerCase()}`, grade);
    this.gradesByKey.set(`name:${grade.name.toLowerCase()}`, grade);
    const stored = this.persist();
    return { ok: true, value: copyGrade(grade), storageError: !stored, message: stored ? 'Grade created.' : this.getStorageErrorMessage() };
  }

  updateGrade(originalCode: string, input: { gradeCode: string; name: string; ratePerKg: string | number; description: string }): ActionResult<Grade> {
    const errors = Validator.validateGrade(input);
    const codeKey = `code:${input.gradeCode.trim().toLowerCase()}`;
    const nameKey = `name:${input.name.trim().toLowerCase()}`;
    const existingCode = this.gradesByKey.get(codeKey);
    const existingName = this.gradesByKey.get(nameKey);
    if (existingCode && existingCode.gradeCode.toLowerCase() !== originalCode.toLowerCase()) errors.gradeCode = 'A grade with this code already exists.';
    if (existingName && existingName.gradeCode.toLowerCase() !== originalCode.toLowerCase()) errors.name = 'A grade with this name already exists.';
    if (Object.keys(errors).length > 0) return { ok: false, errors, message: 'Please correct the highlighted fields.' };
    for (let i = 0; i < this.grades.length; i += 1) {
      if (this.grades[i].gradeCode.toLowerCase() === originalCode.toLowerCase()) {
        const previous = this.grades[i];
        const updated = new Grade(input.gradeCode.trim().toUpperCase(), input.name.trim(), Number(input.ratePerKg), input.description.trim());
        this.grades[i] = updated;
        this.gradesByKey.delete(`code:${previous.gradeCode.toLowerCase()}`);
        this.gradesByKey.delete(`name:${previous.name.toLowerCase()}`);
        this.gradesByKey.set(`code:${updated.gradeCode.toLowerCase()}`, updated);
        this.gradesByKey.set(`name:${updated.name.toLowerCase()}`, updated);
        // Existing records retain their original gradeCode/rate snapshot by design.
        const stored = this.persist();
        return { ok: true, value: copyGrade(updated), storageError: !stored, message: stored ? 'Grade updated. Historical records keep their saved rate.' : this.getStorageErrorMessage() };
      }
    }
    return { ok: false, message: 'Grade was not found.' };
  }

  markRecordPaid(recordId: string, paidDate: string): ActionResult {
    for (let i = 0; i < this.records.length; i += 1) {
      if (this.records[i].recordId === recordId) {
        if (this.records[i].paymentStatus === 'PAID') return { ok: false, message: 'This record is already marked as paid.' };
        const current = this.records[i];
        this.undoStack.push({ action: 'EDIT', record: copyRecord(current), index: i });
        this.records[i] = new CollectionRecord(current.recordId, current.farmerId, current.farmerName, current.collectionDate, current.gradeCode, current.weightKg, current.ratePerKg, current.amount, current.note, 'PAID', paidDate);
        const stored = this.persist();
        return { ok: true, storageError: !stored, message: stored ? 'Payment marked as paid.' : this.getStorageErrorMessage() };
      }
    }
    return { ok: false, message: 'Collection record was not found.' };
  }

  markFarmerPendingPaid(farmerId: string, paidDate: string): ActionResult {
    let changed = 0;
    for (let i = 0; i < this.records.length; i += 1) {
      const record = this.records[i];
      if (record.farmerId === farmerId && record.paymentStatus === 'PENDING') {
        this.undoStack.push({ action: 'EDIT', record: copyRecord(record), index: i });
        this.records[i] = new CollectionRecord(record.recordId, record.farmerId, record.farmerName, record.collectionDate, record.gradeCode, record.weightKg, record.ratePerKg, record.amount, record.note, 'PAID', paidDate);
        changed += 1;
      }
    }
    if (changed === 0) return { ok: false, message: 'This farmer has no pending records.' };
    const stored = this.persist();
    return { ok: true, storageError: !stored, message: stored ? `${changed} records marked as paid.` : this.getStorageErrorMessage() };
  }

  exactSearch(key: 'farmerName' | 'collectionDate', query: string, source?: CollectionRecord[]): { records: CollectionRecord[]; inspector: InspectorResult } {
    const started = performance.now();
    const base = source ?? this.records;
    const merge = new MergeSort<CollectionRecord>();
    const compare = key === 'farmerName'
      ? (a: CollectionRecord, b: CollectionRecord) => a.farmerName.toLowerCase().localeCompare(b.farmerName.toLowerCase())
      : (a: CollectionRecord, b: CollectionRecord) => a.collectionDate.localeCompare(b.collectionDate);
    const sorted = merge.sort(base, compare);
    const binary = new BinarySearch<CollectionRecord>();
    const normalized = query.trim().toLowerCase();
    const target = key === 'farmerName'
      ? new CollectionRecord('', '', normalized, '', '', 0, 0, 0, '', 'PENDING', null)
      : new CollectionRecord('', '', '', normalized, '', 0, 0, 0, '', 'PENDING', null);
    const first = binary.lowerBound(sorted, target, compare);
    const matches: CollectionRecord[] = [];
    for (let i = first; i < sorted.length; i += 1) {
      const currentValue = key === 'farmerName' ? sorted[i].farmerName.toLowerCase() : sorted[i].collectionDate;
      if (currentValue !== normalized) break;
      matches.push(copyRecord(sorted[i]));
    }
    const timeMs = performance.now() - started;
    return { records: matches, inspector: { algorithm: 'MergeSort + BinarySearch', n: base.length, comparisons: merge.comparisons + binary.comparisons, swapsMoves: merge.moves, timeMs } };
  }

  partialSearch(query: string, fields: { farmerName: boolean; note: boolean; date: boolean }, source?: CollectionRecord[]): { records: CollectionRecord[]; inspector: InspectorResult } {
    const started = performance.now();
    const base = source ?? this.records;
    const normalized = query.trim().toLowerCase();
    const linear = new LinearSearch<CollectionRecord>();
    const matches = linear.search(base, (record) => {
      if (normalized.length === 0) return true;
      if (fields.farmerName && record.farmerName.toLowerCase().includes(normalized)) return true;
      if (fields.note && record.note.toLowerCase().includes(normalized)) return true;
      if (fields.date && record.collectionDate.toLowerCase().includes(normalized)) return true;
      return false;
    });
    const output: CollectionRecord[] = [];
    for (let i = 0; i < matches.length; i += 1) output.push(copyRecord(matches[i]));
    return { records: output, inspector: { algorithm: 'LinearSearch', n: base.length, comparisons: linear.comparisons, swapsMoves: linear.moves + matches.length, timeMs: performance.now() - started } };
  }

  sortRecords(field: SortField, direction: SortDirection, algorithm: SortAlgorithm, source?: CollectionRecord[]): { records: CollectionRecord[]; inspector: InspectorResult } {
    const started = performance.now();
    const base = source ?? this.records;
    const factor = direction === 'asc' ? 1 : -1;
    const comparator = (a: CollectionRecord, b: CollectionRecord): number => {
      let comparison = 0;
      if (field === 'amount') comparison = a.amount - b.amount;
      else if (field === 'weightKg') comparison = a.weightKg - b.weightKg;
      else if (field === 'collectionDate') comparison = a.collectionDate.localeCompare(b.collectionDate);
      else comparison = a.farmerName.toLowerCase().localeCompare(b.farmerName.toLowerCase());
      return comparison * factor;
    };
    let sorted: CollectionRecord[];
    let comparisons = 0;
    let moves = 0;
    if (algorithm === 'BubbleSort') {
      const bubble = new BubbleSort<CollectionRecord>();
      sorted = bubble.sort(base, comparator);
      comparisons = bubble.comparisons;
      moves = bubble.moves;
    } else {
      const merge = new MergeSort<CollectionRecord>();
      sorted = merge.sort(base, comparator);
      comparisons = merge.comparisons;
      moves = merge.moves;
    }
    const output: CollectionRecord[] = [];
    for (let i = 0; i < sorted.length; i += 1) output.push(copyRecord(sorted[i]));
    return { records: output, inspector: { algorithm, n: base.length, comparisons, swapsMoves: moves, timeMs: performance.now() - started } };
  }

  benchmark(count: number): Array<{ algorithm: string; n: number; comparisons: number; swapsMoves: number; timeMs: number }> {
    const source: CollectionRecord[] = [];
    for (let i = 0; i < count; i += 1) {
      const weight = ((i * 37) % 199) + 1;
      source.push(new CollectionRecord(`B${i}`, 'F001', 'Benchmark Farmer', '2026-01-01', 'A', weight, 55, weight * 55, '', 'PENDING', null));
    }
    const compare = (a: CollectionRecord, b: CollectionRecord) => a.weightKg - b.weightKg;
    const merge = new MergeSort<CollectionRecord>();
    const mergeStart = performance.now();
    merge.sort(source, compare);
    const mergeTime = performance.now() - mergeStart;
    const bubble = new BubbleSort<CollectionRecord>();
    const bubbleStart = performance.now();
    bubble.sort(source, compare);
    const bubbleTime = performance.now() - bubbleStart;
    return [
      { algorithm: 'MergeSort', n: count, comparisons: merge.comparisons, swapsMoves: merge.moves, timeMs: mergeTime },
      { algorithm: 'BubbleSort', n: count, comparisons: bubble.comparisons, swapsMoves: bubble.moves, timeMs: bubbleTime },
    ];
  }

  getPendingRecords(farmerId?: string): CollectionRecord[] {
    const output: CollectionRecord[] = [];
    for (let i = 0; i < this.records.length; i += 1) {
      const record = this.records[i];
      if (record.paymentStatus === 'PENDING' && (!farmerId || record.farmerId === farmerId)) output.push(copyRecord(record));
    }
    return output;
  }

  getPendingByFarmer(): Map<string, number> {
    const totals = new Map<string, number>();
    for (let i = 0; i < this.records.length; i += 1) {
      const record = this.records[i];
      if (record.paymentStatus === 'PENDING') totals.set(record.farmerId, (totals.get(record.farmerId) ?? 0) + record.amount);
    }
    return totals;
  }

  getCollectionTotalsForFarmer(farmerId: string): { kgThisWeek: number; earningsThisMonth: number; paidAmount: number; pendingAmount: number; paidKg: number; pendingKg: number } {
    const today = new Date();
    const todayText = Validator.toDateString(today);
    const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
    const weekStartText = Validator.toDateString(weekStart);
    const monthPrefix = todayText.substring(0, 7);
    const totals = { kgThisWeek: 0, earningsThisMonth: 0, paidAmount: 0, pendingAmount: 0, paidKg: 0, pendingKg: 0 };
    for (let i = 0; i < this.records.length; i += 1) {
      const record = this.records[i];
      if (record.farmerId !== farmerId) continue;
      if (record.collectionDate >= weekStartText && record.collectionDate <= todayText) totals.kgThisWeek += record.weightKg;
      if (record.collectionDate.substring(0, 7) === monthPrefix) totals.earningsThisMonth += record.amount;
      if (record.paymentStatus === 'PAID') { totals.paidAmount += record.amount; totals.paidKg += record.weightKg; }
      else { totals.pendingAmount += record.amount; totals.pendingKg += record.weightKg; }
    }
    return totals;
  }

  getFarmerRecords(farmerId: string): CollectionRecord[] {
    const output: CollectionRecord[] = [];
    for (let i = 0; i < this.records.length; i += 1) if (this.records[i].farmerId === farmerId) output.push(copyRecord(this.records[i]));
    return output;
  }
}
