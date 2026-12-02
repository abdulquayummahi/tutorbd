import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { Phone, PHONE, Trim } from '../../common/transforms';

export class UpdateTutorProfileDto {
  @IsOptional() @Trim() @IsString() @IsNotEmpty() fullName?: string;
  @IsOptional() @Trim() @IsString() @IsNotEmpty() highestEducation?: string;
  @IsOptional() @Trim() @IsString() @IsNotEmpty() preferredSubjects?: string;
  @IsOptional()
  @Phone()
  @Matches(PHONE, { message: 'Invalid Bangladeshi phone number' })
  phone?: string;
  @IsOptional() @Trim() @IsString() @IsNotEmpty() address?: string;
}
