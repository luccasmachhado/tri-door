
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';

import { Reading } from './reading.entity.js';

@Entity()
export class Door {
  
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  deviceID: number;

  @Column()
  name: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Reading, (reading) => reading.door)
  readings: Reading[];
}
