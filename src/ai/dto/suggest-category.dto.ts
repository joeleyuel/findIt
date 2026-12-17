import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SuggestCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description: string;
}
