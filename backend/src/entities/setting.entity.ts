import { Column, Entity, PrimaryColumn } from 'typeorm';

// This table has one row, with id 1.
@Entity('settings')
export class Setting {
  @PrimaryColumn()
  id: number;

  @Column({ type: 'int', default: 10 })
  commissionRate: number;

  @Column({ default: false })
  maintenanceMode: boolean;
}
