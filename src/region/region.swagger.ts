import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class CreateRegionBodyDto {
  @ApiProperty({ minLength: 3, maxLength: 255, example: 'Brazil' })
  name: string

  @ApiProperty({
    minLength: 3,
    maxLength: 255,
    pattern: '^[a-z0-9-]+$',
    example: 'brazil',
  })
  slug: string

  @ApiProperty({ format: 'uri', example: 'https://example.com/flags/brazil.png' })
  flag: string
}

export class UpdateRegionBodyDto {
  @ApiPropertyOptional({ minLength: 3, maxLength: 255, example: 'Brasil' })
  name?: string

  @ApiPropertyOptional({
    minLength: 3,
    maxLength: 255,
    pattern: '^[a-z0-9-]+$',
    example: 'brasil',
  })
  newSlug?: string

  @ApiPropertyOptional({ format: 'uri', example: 'https://example.com/flags/brasil.png' })
  flag?: string
}
