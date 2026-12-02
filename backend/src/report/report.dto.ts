import { IsIn, IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';
import { Trim } from '../common/transforms';

export class CreateReportDto {
  @IsIn(['tuition', 'tutor']) targetType: string;
  @IsUUID() targetId: string;
  @Trim() @IsString() @IsNotEmpty() @MaxLength(500) reason: string;
}
