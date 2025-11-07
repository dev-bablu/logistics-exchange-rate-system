import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Receipt } from "./receipt.entity";
@Entity("payments")
@Index(["receiptId"])
export class Payment {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: "payment_id", unique: true }) paymentId: string;
  @Column({ name: "receipt_id" }) receiptId: string;
  @ManyToOne(() => Receipt, (receipt) => receipt.payments)
  @JoinColumn({ name: "receipt_id", referencedColumnName: "receiptId" })
  receipt: Receipt;
  @Column({ type: "date" }) date: string;
  @Column({ length: 3 }) currency: string;
  @Column({ type: "decimal", precision: 15, scale: 2 }) amount: number;
  @Column({ name: "exr_date", type: "date" }) exrDate: string;
  @Column({ name: "exr_base_currency", length: 3 }) exrBaseCurrency: string;
  @Column({ name: "exr_quote_currency", length: 3 }) exrQuoteCurrency: string;
  @Column({ name: "exr_rate", type: "decimal", precision: 10, scale: 6 })
  exrRate: number;
  @Column({ name: "exr_source" }) exrSource: string;
  @Column({ name: "exr_version", type: "int", nullable: true })
  exrVersion: number;
  @Column({ name: "amount_base_usd", type: "decimal", precision: 15, scale: 2 })
  amountBaseUsd: number;
  @Column({ name: "fx_realized_usd", type: "decimal", precision: 15, scale: 2 })
  fxRealizedUsd: number;
  @CreateDateColumn({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP(6)",
  })
  createdAt: Date;
}
