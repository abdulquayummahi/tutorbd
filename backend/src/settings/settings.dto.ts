import { IsBoolean, IsInt, Max, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsInt() @Min(0) @Max(100) commissionRate: number;
  @IsBoolean() maintenanceMode: boolean;
}
