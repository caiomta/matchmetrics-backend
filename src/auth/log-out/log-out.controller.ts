import { Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger'
import { Request, Response } from 'express'
import { AuthService } from '../auth.service'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { Authenticated } from '../auth.decorator'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Auth')
@Controller('log-out')
export class LogOutController {
  constructor(private readonly authService: AuthService) {}

  @Authenticated()
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({
    summary: 'Log out and invalidate the current session (Authenticated)',
    description:
      'Requires a valid session. The `X-Refresh-Token` header is required to locate and delete the session from the database, and response token headers are cleared.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Logged out successfully',
    type: NoDataSuccessResponseDto,
    headers: {
      Authorization: {
        description: 'Cleared to empty string',
        schema: { type: 'string', example: '' },
      },
      'X-Refresh-Token': {
        description: 'Cleared to empty string',
        schema: { type: 'string', example: '' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized / invalid or missing session (E004)',
    type: ErrorResponseDto,
  })
  async logOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response
  ): Promise<NoDataSuccessResponseBody> {
    await this.authService.logOut(request, response)

    return new SuccessResponseBody(HttpStatus.OK, 'Logged out successfully')
  }
}
