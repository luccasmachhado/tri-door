
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
} from 'typeorm';

import { Door } from './door.entity.js';

@Entity()
export class Reading {
    
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  reading_date: Date;

  @Column('float')
  reading: number;

  @ManyToOne(() => Door, (door) => door.readings)
  door: Door;
}
