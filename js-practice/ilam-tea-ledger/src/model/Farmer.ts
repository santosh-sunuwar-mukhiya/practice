export class Farmer {
  constructor(
    public farmerId: string,
    public fullName: string,
    public phone: string,
    public village: string,
    public joinedDate: string,
    public pin: string,
    public active: boolean = true,
  ) {}
}
