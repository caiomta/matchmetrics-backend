import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import ErrorCode from 'src/common/util/error-code'

export class NoDataSuccessResponseDto {
  @ApiProperty({ example: 200 })
  statusCode: number

  @ApiProperty({ format: 'date-time', example: '2026-01-01T12:00:00.000Z' })
  timestamp: string

  @ApiProperty({ example: 'Operation completed successfully' })
  message: string
}

export class ErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number

  @ApiProperty({ format: 'date-time', example: '2026-01-01T12:00:00.000Z' })
  timestamp: string

  @ApiProperty({ enum: ErrorCode, enumName: 'ErrorCode', example: ErrorCode.VALIDATION_ERROR })
  errorCode: ErrorCode

  @ApiProperty({ example: 'Validation error' })
  message: string

  @ApiPropertyOptional({
    type: 'object',
    additionalProperties: {
      type: 'array',
      items: { type: 'string' },
    },
    example: { email: ['Invalid email address'] },
  })
  errors?: { [key: string]: string[] | undefined }
}

export class RegionDto {
  @ApiProperty({ example: 'cm0x1y2z30000abc123def456' })
  id: string

  @ApiProperty({ example: 'Brazil' })
  name: string

  @ApiProperty({ example: 'brazil' })
  slug: string

  @ApiProperty({ format: 'uri', example: 'https://example.com/flags/brazil.png' })
  flag: string
}

export class TeamDto {
  @ApiProperty({ example: 'cm0x1y2z30001abc123def456' })
  id: string

  @ApiProperty({ example: 'Flamengo' })
  name: string

  @ApiProperty({ example: 'flamengo' })
  slug: string

  @ApiProperty({ format: 'uri', example: 'https://example.com/shields/flamengo.png' })
  shield: string
}

export class ChampionshipWithRegionDto {
  @ApiProperty({ example: 'cm0x1y2z30002abc123def456' })
  id: string

  @ApiProperty({ example: 'Campeonato Brasileiro' })
  name: string

  @ApiProperty({ example: 'brasileirao-2025' })
  slug: string

  @ApiProperty({ example: '2025' })
  season: string

  @ApiProperty({ type: () => RegionDto, nullable: true })
  region: RegionDto | null
}

export class ChampionshipWithFavoritedDto extends ChampionshipWithRegionDto {
  @ApiProperty({ example: false })
  favorited: boolean
}

export class MatchWithTeamsDto {
  @ApiProperty({ example: 'cm0x1y2z30003abc123def456' })
  id: string

  @ApiProperty({ format: 'date-time', example: '2025-05-10T19:30:00.000Z' })
  date: string

  @ApiProperty({ example: 'brasileirao-2025' })
  championshipSlug: string

  @ApiProperty({ type: () => TeamDto })
  homeTeam: TeamDto

  @ApiProperty({ example: 2 })
  homeTeamGoals: number

  @ApiProperty({ type: Number, nullable: true, example: null })
  homeTeamPenalties: number | null

  @ApiProperty({ type: () => TeamDto })
  awayTeam: TeamDto

  @ApiProperty({ example: 1 })
  awayTeamGoals: number

  @ApiProperty({ type: Number, nullable: true, example: null })
  awayTeamPenalties: number | null
}
