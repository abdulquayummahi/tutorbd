import { IsIn, IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { Trim } from '../../common/transforms';

export class CreateTuitionDto {
  @Trim() @IsString() @IsNotEmpty() title: string;
  @Trim() @IsString() @IsNotEmpty() gradeLevel: string;
  @Trim() @IsString() @IsNotEmpty() subjects: string;
  @IsInt() @Min(1) @Max(7) daysPerWeek: number;
  @Trim() @IsString() @IsNotEmpty() location: string;
  @IsInt() @Min(500) @Max(1000000) salary: number;
}

export class UpdateApplicationDto {
  @IsIn(['accepted', 'rejected']) status: string;
}
