import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from '../entities/setting.entity';
import { UpdateSettingsDto } from './settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Setting) private settingRepo: Repository<Setting>,
  ) {}

  async get(): Promise<Setting> {
    const saved = await this.settingRepo.findOneBy({ id: 1 });
    return (
      saved ??
      this.settingRepo.create({
        id: 1,
        commissionRate: 10,
        maintenanceMode: false,
      })
    );
  }

  async update(dto: UpdateSettingsDto) {
    return this.settingRepo.save({ ...(await this.get()), ...dto, id: 1 });
  }
}
