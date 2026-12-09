import { User } from '../model/User';
import { LedgerController } from './LedgerController';

export interface SessionUser {
  username: string;
  role: 'ADMIN' | 'FARMER';
  farmerId: string | null;
  fullName?: string;
}

export class AuthController {
  private readonly usersByUsername = new Map<string, User>();
  constructor(private readonly ledger: LedgerController) {
    this.usersByUsername.set('admin', new User('admin', 'admin123', 'ADMIN', null));
    const farmers = ledger.getFarmerUsers();
    for (let i = 0; i < farmers.length; i += 1) this.usersByUsername.set(farmers[i].username.toUpperCase(), new User(farmers[i].username.toUpperCase(), farmers[i].password, 'FARMER', farmers[i].farmerId));
  }

  loginAdmin(username: string, password: string): { ok: boolean; message?: string; user?: SessionUser } {
    const user = this.usersByUsername.get(username.trim().toLowerCase());
    if (!user || user.role !== 'ADMIN' || user.password !== password) return { ok: false, message: 'Wrong password' };
    return { ok: true, user: { username: user.username, role: 'ADMIN', farmerId: null } };
  }

  loginFarmer(farmerId: string, pin: string): { ok: boolean; message?: string; user?: SessionUser } {
    // Refresh this login map so farmers registered or edited during the current session are immediately usable.
    const farmerUsers = this.ledger.getFarmerUsers();
    for (let i = 0; i < farmerUsers.length; i += 1) {
      this.usersByUsername.set(farmerUsers[i].username.toUpperCase(), new User(farmerUsers[i].username.toUpperCase(), farmerUsers[i].password, 'FARMER', farmerUsers[i].farmerId));
    }
    const id = farmerId.trim().toUpperCase();
    const farmer = this.ledger.findFarmer(id);
    if (!farmer) return { ok: false, message: `No farmer with ID ${id || '(blank)'}` };
    if (!/^\d{4}$/.test(pin)) return { ok: false, message: 'PIN must be exactly 4 digits' };
    if (farmer.pin !== pin) return { ok: false, message: 'Wrong password' };
    if (!farmer.active) return { ok: false, message: 'This farmer account is inactive. Contact the collection centre.' };
    return { ok: true, user: { username: id, role: 'FARMER', farmerId: id, fullName: farmer.fullName } };
  }
}
