import { Controller, Get, HttpStatus, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger'
import SuccessResponseBody from 'src/common/response-bodies/success-response-body'
import { AuthService } from '../auth.service'
import { Request } from 'express'
import { Public } from '../auth.decorator'
import { AuthStatusResponseDto } from '../auth.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Auth')
@Controller('auth/status')
export class StatusController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Get()
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({
    summary: 'Check whether the current request is authenticated (Public)',
    description:
      'Authentication headers are optional. Checks whether `Authorization` (JWT) or `X-Refresh-Token` is valid.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Auth status retrieved',
    type: AuthStatusResponseDto,
  })
  async getAuthStatus(
    @Req() request: Request
  ): Promise<SuccessResponseBody<{ authenticated: boolean }>> {
    const authenticated = await this.authService.getAuthStatus(request)

    return new SuccessResponseBody(HttpStatus.OK, 'Auth status retrieved', { authenticated })
  }
}
