import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateTeamBodyDto {
  @ApiProperty({ minLength: 3, maxLength: 255, example: 'Flamengo' })
  name: string

  @ApiProperty({
    minLength: 3,
    maxLength: 255,
    pattern: '^[a-z0-9-]+$',
    example: 'flamengo',
  })
  slug: string

  @ApiProperty({ format: 'uri', example: 'https://example.com/shields/flamengo.png' })
  shield: string
}

export class UpdateTeamBodyDto {
  @ApiPropertyOptional({ minLength: 3, maxLength: 255, example: 'CR Flamengo' })
  name?: string

  @ApiPropertyOptional({
    minLength: 3,
    maxLength: 255,
    pattern: '^[a-z0-9-]+$',
    example: 'cr-flamengo',
  })
  newSlug?: string

  @ApiPropertyOptional({ format: 'uri', example: 'https://example.com/shields/cr-flamengo.png' })
  shield?: string
}
