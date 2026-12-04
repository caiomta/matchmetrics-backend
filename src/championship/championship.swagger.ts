import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import {
  ChampionshipWithFavoritedDto,
  ChampionshipWithRegionDto,
  MatchWithTeamsDto,
  NoDataSuccessResponseDto,
} from 'src/swagger/common.swagger'

export class CreateChampionshipBodyDto {
  @ApiProperty({ minLength: 3, maxLength: 255, example: 'Campeonato Brasileiro' })
  name: string

  @ApiProperty({
    minLength: 3,
    maxLength: 255,
    pattern: '^[a-z0-9-]+$',
    example: 'brasileirao-2025',
  })
  slug: string

  @ApiProperty({
    pattern: '^\\d{4}(-\\d{4})?$',
    description: 'Season in YYYY or YYYY-YYYY format',
    example: '2025',
  })
  season: string

  @ApiProperty({ example: 'brazil' })
  regionSlug: string
}

export class UpdateChampionshipBodyDto {
  @ApiPropertyOptional({ minLength: 3, maxLength: 255, example: 'Campeonato Brasileiro Série A' })
  name?: string

  @ApiPropertyOptional({
    minLength: 3,
    maxLength: 255,
    pattern: '^[a-z0-9-]+$',
    example: 'brasileirao-serie-a-2025',
  })
  newSlug?: string

  @ApiPropertyOptional({
    pattern: '^\\d{4}(-\\d{4})?$',
    description: 'Season in YYYY or YYYY-YYYY format',
    example: '2025',
  })
  season?: string

  @ApiPropertyOptional({ example: 'brazil' })
  regionSlug?: string
}

export class ChampionshipListResponseDto extends NoDataSuccessResponseDto {
  @ApiProperty({ type: () => [ChampionshipWithFavoritedDto] })
  data: ChampionshipWithFavoritedDto[]
}

export class ChampionshipDetailResponseDto extends NoDataSuccessResponseDto {
  @ApiProperty({ type: () => ChampionshipWithRegionDto })
  data: ChampionshipWithRegionDto
}

export class ChampionshipMatchesResponseDto extends NoDataSuccessResponseDto {
  @ApiProperty({ type: () => [MatchWithTeamsDto] })
  data: MatchWithTeamsDto[]
}
