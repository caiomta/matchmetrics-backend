import { Controller, Get, HttpStatus, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger'
import { AuthService } from '../auth.service'
import { Request } from 'express'
import SuccessResponseBody from 'src/common/response-bodies/success-response-body'
import { Authenticated } from '../auth.decorator'
import { WhoAmIResponseDto } from '../auth.swagger'
import { ErrorResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Auth')
@Controller('whoami')
export class WhoamiController {
  constructor(private readonly authService: AuthService) {}

  @Authenticated()
  @Get()
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Get authenticated user information (Authenticated)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User information retrieved successfully',
    type: WhoAmIResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized / invalid or missing session (E004)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User does not exist (E003)',
    type: ErrorResponseDto,
  })
  async whoAmI(
    @Req() request: Request
  ): Promise<SuccessResponseBody<{ id: string; email: string; role: string }>> {
    const data = await this.authService.whoAmI(request)

    return new SuccessResponseBody(HttpStatus.OK, 'User information retrieved successfully', data)
  }
}
