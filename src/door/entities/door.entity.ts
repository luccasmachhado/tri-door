import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Reading } from './reading.entity.js';

export type DeviceStatus = 'online' | 'offline';

@Entity()
export class Door {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'int', unique: true })
  deviceID: number;

  @Column({
    type: 'varchar',
    length: 10,
    default: 'offline',
  })
  status: DeviceStatus;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Reading, (reading) => reading.door)
  readings: Reading[];

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  lastSeen: Date | null;
}