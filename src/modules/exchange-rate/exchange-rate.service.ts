import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { ExchangeRate } from "../../entities/exchange-rate.entity";

@Injectable()
export class ExchangeRateService {
  constructor(
    @InjectRepository(ExchangeRate)
    private exchangeRateRepository: Repository<ExchangeRate>,
  ) {}

  async createSystemRate(dto: any) {
    // Find the latest version for this currency pair (regardless of date)
    const latestRecord = await this.exchangeRateRepository.findOne({
      where: {
        baseCurrency: dto.baseCurrency,
        quoteCurrency: dto.quoteCurrency,
        source: dto.source || 'system',
      },
      order: { version: 'DESC' },
    });

    // If no record exists for this currency pair, create the first one
    if (!latestRecord) {
      const exchangeRate = this.exchangeRateRepository.create({
        date: dto.date,
        baseCurrency: dto.baseCurrency,
        quoteCurrency: dto.quoteCurrency,
        rate: dto.rate,
        source: dto.source || 'system',
        version: 1,
        active: true,
        createdAt: new Date(),
      });

      const savedRate = await this.exchangeRateRepository.save(exchangeRate);
      return {
        ...savedRate,
        message: 'Rate created successfully',
        isDuplicate: false
      };
    }

    // Check if the latest record has the exact same rate value (precise decimal comparison)
    if (Number(latestRecord.rate) === Number(dto.rate)) {
      // Exact same rate value - prevent duplicate entry
      return {
        ...latestRecord,
        message: 'Rate already exists with same value - no duplicate created',
        isDuplicate: true
      };
    }

    // Different rate value - create new version
    // First, deactivate the current active rate if it exists
    if (latestRecord.active) {
      await this.exchangeRateRepository.update(
        { id: latestRecord.id },
        { active: false }
      );
    }

    // Create new version
    const newVersion = latestRecord.version + 1;
    const exchangeRate = this.exchangeRateRepository.create({
      date: dto.date,
      baseCurrency: dto.baseCurrency,
      quoteCurrency: dto.quoteCurrency,
      rate: dto.rate,
      source: dto.source || 'system',
      version: newVersion,
      active: true,
      createdAt: new Date(),
    });

    const savedRate = await this.exchangeRateRepository.save(exchangeRate);
    return {
      ...savedRate,
      message: 'Rate updated successfully',
      isDuplicate: false
    };
  }

  async createOverride(dto: any) {
    // Find the latest version for this currency pair override (regardless of date)
    const latestRecord = await this.exchangeRateRepository.findOne({
      where: {
        baseCurrency: dto.baseCurrency,
        quoteCurrency: dto.quoteCurrency,
        source: 'OVERRIDE',
      },
      order: { version: 'DESC' },
    });

    // If no override record exists for this currency pair, create the first one
    if (!latestRecord) {
      const exchangeRate = this.exchangeRateRepository.create({
        date: dto.date,
        baseCurrency: dto.baseCurrency,
        quoteCurrency: dto.quoteCurrency,
        rate: dto.rate,
        source: 'OVERRIDE',
        version: 1,
        active: true,
        overriddenById: dto.overriddenById,
        reason: dto.reason,
        createdAt: new Date(),
      });

      const savedRate = await this.exchangeRateRepository.save(exchangeRate);
      return {
        ...savedRate,
        message: 'Override rate created successfully',
        isDuplicate: false
      };
    }

    // Check if the latest record has the exact same rate value (precise decimal comparison)
    if (Number(latestRecord.rate) === Number(dto.rate)) {
      // Exact same rate value - prevent duplicate entry
      return {
        ...latestRecord,
        message: 'Override rate already exists with same value - no duplicate created',
        isDuplicate: true
      };
    }

    // Different rate value - create new version
    // First, deactivate the current active override if it exists
    if (latestRecord.active) {
      await this.exchangeRateRepository.update(
        { id: latestRecord.id },
        { active: false }
      );
    }

    // Create new version
    const newVersion = latestRecord.version + 1;
    const exchangeRate = this.exchangeRateRepository.create({
      date: dto.date,
      baseCurrency: dto.baseCurrency,
      quoteCurrency: dto.quoteCurrency,
      rate: dto.rate,
      source: 'OVERRIDE',
      version: newVersion,
      active: true,
      overriddenById: dto.overriddenById,
      reason: dto.reason,
      createdAt: new Date(),
    });

    const savedRate = await this.exchangeRateRepository.save(exchangeRate);
    return {
      ...savedRate,
      message: 'Override rate updated successfully',
      isDuplicate: false
    };
  }

  async getEffectiveRate(dto: any) {
    // If preferredVersion is specified, try to get that specific version
    if (dto.preferredVersion) {
      const specificRate = await this.exchangeRateRepository.findOne({
        where: {
          baseCurrency: dto.baseCurrency,
          quoteCurrency: dto.quoteCurrency,
          version: dto.preferredVersion,
          active: true,
        },
      });

      if (specificRate) {
        return {
          date: specificRate.date,
          baseCurrency: specificRate.baseCurrency,
          quoteCurrency: specificRate.quoteCurrency,
          rate: specificRate.rate,
          source: specificRate.source,
          version: specificRate.version,
          isOverride: specificRate.source === 'OVERRIDE',
        };
      }
    }

    // First try to get the latest active override rate for this currency pair (regardless of date)
    let effectiveRate = await this.exchangeRateRepository.findOne({
      where: {
        baseCurrency: dto.baseCurrency,
        quoteCurrency: dto.quoteCurrency,
        source: 'OVERRIDE',
        active: true,
      },
      order: { version: 'DESC' },
    });

    // If no override, get the latest active system rate for this currency pair (regardless of date)
    // Look for any rate that is not an override (system, ECB, etc.)
    if (!effectiveRate) {
      effectiveRate = await this.exchangeRateRepository.findOne({
        where: {
          baseCurrency: dto.baseCurrency,
          quoteCurrency: dto.quoteCurrency,
          source: 'system',
          active: true,
        },
        order: { version: 'DESC' },
      });
    }

    // If still no rate found, try to find any active rate that's not an override
    if (!effectiveRate) {
      effectiveRate = await this.exchangeRateRepository.findOne({
        where: {
          baseCurrency: dto.baseCurrency,
          quoteCurrency: dto.quoteCurrency,
          active: true,
        },
        order: { version: 'DESC' },
      });
    }

    if (!effectiveRate) {
      throw new NotFoundException('No exchange rate found for the specified currency pair');
    }

    return {
      date: effectiveRate.date,
      baseCurrency: effectiveRate.baseCurrency,
      quoteCurrency: effectiveRate.quoteCurrency,
      rate: effectiveRate.rate,
      source: effectiveRate.source,
      version: effectiveRate.version,
      isOverride: effectiveRate.source === 'OVERRIDE',
    };
  }

  async getRateByVersion(dto: any) {
    const rate = await this.exchangeRateRepository.findOne({
      where: {
        baseCurrency: dto.baseCurrency,
        quoteCurrency: dto.quoteCurrency,
        version: dto.version,
        active: true,
      },
    });

    if (!rate) {
      throw new NotFoundException(`Exchange rate version ${dto.version} not found for ${dto.baseCurrency}-${dto.quoteCurrency}`);
    }

    return {
      date: rate.date,
      baseCurrency: rate.baseCurrency,
      quoteCurrency: rate.quoteCurrency,
      rate: rate.rate,
      source: rate.source,
      version: rate.version,
      isOverride: rate.source === 'OVERRIDE',
    };
  }

  async getActiveRates(date: string) {
    // Get all active rates for the date
    const activeRates = await this.exchangeRateRepository.find({
      where: {
        date,
        active: true,
      },
      order: { baseCurrency: 'ASC', quoteCurrency: 'ASC', version: 'DESC' },
    });

    // Group by currency pair and get only the latest version for each
    const rateMap = new Map();
    activeRates.forEach(rate => {
      const key = `${rate.baseCurrency}-${rate.quoteCurrency}-${rate.source}`;
      if (!rateMap.has(key) || rateMap.get(key).version < rate.version) {
        rateMap.set(key, rate);
      }
    });

    return Array.from(rateMap.values()).map(rate => ({
      id: rate.id,
      date: rate.date,
      baseCurrency: rate.baseCurrency,
      quoteCurrency: rate.quoteCurrency,
      rate: rate.rate,
      source: rate.source,
      version: rate.version,
      active: rate.active,
      overriddenById: rate.overriddenById,
      reason: rate.reason,
      createdAt: rate.createdAt,
    }));
  }

  async getAllRates(date: string) {
    const allRates = await this.exchangeRateRepository.find({
      where: { date },
      order: { baseCurrency: 'ASC', quoteCurrency: 'ASC', version: 'DESC' },
    });

          return allRates.map(rate => ({
        id: rate.id,
        date: rate.date,
        baseCurrency: rate.baseCurrency,
        quoteCurrency: rate.quoteCurrency,
        rate: rate.rate,
        source: rate.source,
        version: rate.version,
        active: rate.active,
        overriddenById: rate.overriddenById,
        reason: rate.reason,
        createdAt: rate.createdAt,
      }));
  }

  async getRateHistory(date: string, baseCurrency: string, quoteCurrency: string) {
    const rates = await this.exchangeRateRepository.find({
      where: {
        date,
        baseCurrency,
        quoteCurrency,
      },
      order: { version: 'ASC' },
    });

    const activeRate = rates.find(rate => rate.active);

    return {
      rates: rates.map(rate => ({
        id: rate.id,
        date: rate.date,
        baseCurrency: rate.baseCurrency,
        quoteCurrency: rate.quoteCurrency,
        rate: rate.rate,
        source: rate.source,
        version: rate.version,
        overriddenById: rate.overriddenById,
        reason: rate.reason,
        createdAt: rate.createdAt,
      })),
      activeRate: activeRate ? {
        id: activeRate.id,
        date: activeRate.date,
        baseCurrency: activeRate.baseCurrency,
        quoteCurrency: activeRate.quoteCurrency,
        rate: activeRate.rate,
        source: activeRate.source,
        version: activeRate.version,
      } : null,
      latestVersion: rates.length > 0 ? Math.max(...rates.map(r => r.version)) : 0,
    };
  }

  // Utility method to clean up duplicate active records (for data integrity)
  async cleanupDuplicateActiveRates() {
    const duplicateGroups = await this.exchangeRateRepository
      .createQueryBuilder('rate')
      .select([
        'rate.date',
        'rate.baseCurrency', 
        'rate.quoteCurrency',
        'rate.source',
        'COUNT(*) as count'
      ])
      .where('rate.active = :active', { active: true })
      .groupBy('rate.date, rate.baseCurrency, rate.quoteCurrency, rate.source')
      .having('COUNT(*) > 1')
      .getRawMany();

    let cleanedCount = 0;

    for (const group of duplicateGroups) {
      // Get all active rates for this group
      const duplicates = await this.exchangeRateRepository.find({
        where: {
          date: group.rate_date,
          baseCurrency: group.rate_baseCurrency,
          quoteCurrency: group.rate_quoteCurrency,
          source: group.rate_source,
          active: true,
        },
        order: { version: 'DESC' },
      });

      // Keep only the latest version, deactivate others
      if (duplicates.length > 1) {
        const latestRate = duplicates[0]; // Already ordered by version DESC
        const olderRates = duplicates.slice(1);

        await this.exchangeRateRepository.update(
          { id: In(olderRates.map(r => r.id)) },
          { active: false }
        );

        cleanedCount += olderRates.length;
      }
    }

    return {
      message: `Cleaned up ${cleanedCount} duplicate active records`,
      cleanedCount,
    };
  }
}
