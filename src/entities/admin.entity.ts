import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from "typeorm";
import { ExchangeRate } from "./exchange-rate.entity";
@Entity("admin_users")
export class Admin {
  @PrimaryGeneratedColumn() id?: number;
  @Column({ unique: true }) email: string;
  @Column({ type: "varchar", length: 255, nullable: true, default: null })
  @Index()
  name: string;
  @Column({ type: "varchar", length: 20, nullable: true, default: null })
  phone: string;
  @Column({ type: "text", nullable: true, default: null }) address: string;
  @Column({ nullable: true, name: "gov_doc_1" }) govDoc1: string;
  @Column({ nullable: true, name: "gov_doc_2" }) govDoc2: string;
  @Column() password: string;
  @Column({ type: "enum", enum: [0, 1], default: 1 }) status?: string;
  @CreateDateColumn({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP(6)",
    name: "created_at",
  })
  createdAt?: Date;
  @Column({ type: "boolean", default: false, name: "is_import_coordinator" })
  isImportCoordinator: boolean;
  @UpdateDateColumn({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP(6)",
    onUpdate: "CURRENT_TIMESTAMP(6)",
    name: "updated_at",
  })
  updatedAt?: Date;
  @Column({ type: "boolean", default: true, name: "is_active" })
  isActive: boolean;
  @Column({ type: "bigint", nullable: true, name: "last_login_time" })
  lastLoginTime?: number;
  @Column({ type: "text", nullable: true, name: "reset_token" })
  resetToken: string;
  @OneToMany(() => ExchangeRate, (rate) => rate.overriddenBy)
  exchangeRateOverrides: ExchangeRate[];
}
