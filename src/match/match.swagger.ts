import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { NoDataSuccessResponseDto } from 'src/swagger/common.swagger'

export class CreateMatchTeamDto {
  @ApiProperty({ example: 'flamengo' })
  slug: string

  @ApiProperty({ type: 'integer', example: 2 })
  goals: number

  @ApiPropertyOptional({ type: 'integer', example: 4 })
  penalties?: number
}

export class CreateMatchBodyDto {
  @ApiProperty({ example: 'brasileirao-2025' })
  championshipSlug: string

  @ApiProperty({ type: () => CreateMatchTeamDto })
  homeTeam: CreateMatchTeamDto

  @ApiProperty({ type: () => CreateMatchTeamDto })
  awayTeam: CreateMatchTeamDto

  @ApiProperty({ format: 'date-time', example: '2025-05-10T19:30:00.000Z' })
  date: Date
}

export class UpdateMatchTeamDto {
  @ApiPropertyOptional({ example: 'flamengo' })
  slug?: string

  @ApiPropertyOptional({ type: 'integer', example: 3 })
  goals?: number

  @ApiPropertyOptional({ type: 'integer', example: 5 })
  penalties?: number
}

export class UpdateMatchBodyDto {
  @ApiPropertyOptional({ example: 'brasileirao-2025' })
  championshipSlug?: string

  @ApiPropertyOptional({ type: () => UpdateMatchTeamDto })
  homeTeam?: UpdateMatchTeamDto

  @ApiPropertyOptional({ type: () => UpdateMatchTeamDto })
  awayTeam?: UpdateMatchTeamDto

  @ApiPropertyOptional({ format: 'date-time', example: '2025-05-10T20:00:00.000Z' })
  date?: Date
}

export class CreateMatchDataDto {
  @ApiProperty({ example: 'cm0x1y2z30003abc123def456' })
  id: string
}

export class CreateMatchResponseDto extends NoDataSuccessResponseDto {
  @ApiProperty({ type: () => CreateMatchDataDto })
  data: CreateMatchDataDto
}
