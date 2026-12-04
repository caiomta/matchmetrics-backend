import { ApiProperty } from '@nestjs/swagger'
import { NoDataSuccessResponseDto } from 'src/swagger/common.swagger'

export class SignUpBodyDto {
  @ApiProperty({ format: 'email', example: 'user@example.com' })
  email: string

  @ApiProperty({
    minLength: 8,
    maxLength: 255,
    description:
      'Password with 8–255 characters, containing at least one uppercase letter, one lowercase letter, one digit, and one special character.',
    example: 'StrongPass1!',
  })
  password: string
}

export class LogInBodyDto {
  @ApiProperty({ format: 'email', example: 'user@example.com' })
  email: string

  @ApiProperty({ example: 'StrongPass1!' })
  password: string
}

export class AuthStatusDataDto {
  @ApiProperty({ example: true })
  authenticated: boolean
}

export class AuthStatusResponseDto extends NoDataSuccessResponseDto {
  @ApiProperty({ type: () => AuthStatusDataDto })
  data: AuthStatusDataDto
}

export class WhoAmIDataDto {
  @ApiProperty({ example: 'cm0x1y2z30000abc123def456' })
  id: string

  @ApiProperty({ format: 'email', example: 'user@example.com' })
  email: string

  @ApiProperty({ enum: ['user', 'admin'], example: 'user' })
  role: string
}

export class WhoAmIResponseDto extends NoDataSuccessResponseDto {
  @ApiProperty({ type: () => WhoAmIDataDto })
  data: WhoAmIDataDto
}
