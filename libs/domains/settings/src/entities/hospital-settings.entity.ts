
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('hospital_settings')
export class HospitalSettings extends Document {
  @Column({ length: 200, nullable: true })
  logoUrl: string;

  @Column({ length: 7, nullable: true })
  primaryColor: string;

  @Column({ length: 7, nullable: true })
  secondaryColor: string;
}
