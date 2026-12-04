import { ApiProperty } from '@nestjs/swagger'

export class DeleteMeBodyDto {
  @ApiProperty({ description: 'Current user password for confirmation', example: 'StrongPass1!' })
  password: string
}
