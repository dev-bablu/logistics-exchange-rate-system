import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
    Unique,
} from "typeorm";
import { Admin } from "./admin.entity";
@Entity("exchange_rates")
@Unique(["date", "baseCurrency", "quoteCurrency", "version"])
@Index(["date", "baseCurrency", "quoteCurrency"])
@Index(["active"])
export class ExchangeRate {
    @PrimaryGeneratedColumn() id: number;
    @Column({ type: "date" }) date: string;
    @Column({ name: "base_currency", length: 3 }) baseCurrency: string;
    @Column({ name: "quote_currency", length: 3 }) quoteCurrency: string;
    @Column({ type: "decimal", precision: 10, scale: 6 }) rate: number;
    @Column({ default: "system" }) source: string;
    @Column({ type: "int", default: 1 }) version: number;
    @Column({ type: "boolean", default: true }) active: boolean;
    @Column({ name: "overridden_by", nullable: true }) overriddenById?: number;
    @ManyToOne(() => Admin, { nullable: true })
    @JoinColumn({ name: "overridden_by" })
    overriddenBy?: Admin;
    @CreateDateColumn({
        type: "timestamp",
        default: () => "CURRENT_TIMESTAMP(6)",
    })
    createdAt: Date;
    @Column({ type: "text", nullable: true }) reason?: string;
}
