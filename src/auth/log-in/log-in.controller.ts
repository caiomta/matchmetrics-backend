import { Body, Controller, HttpCode, HttpStatus, Post, Res, UsePipes } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { AuthService } from '../auth.service'
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe'
import { LogInInput, logInSchema } from './log-in.schema'
import { Response } from 'express'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { Public } from '../auth.decorator'
import { LogInBodyDto } from '../auth.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'

@ApiTags('Auth')
@Controller('log-in')
export class LogInController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post()
  @UsePipes(new ZodValidationPipe(logInSchema))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log in and create a session (Public)',
    description:
      'Authenticates a user and returns `Authorization` (Bearer JWT) and `X-Refresh-Token` response headers.',
  })
  @ApiBody({ type: LogInBodyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login successful',
    type: NoDataSuccessResponseDto,
    headers: {
      Authorization: {
        description: 'Bearer JWT access token (valid for 5 minutes)',
        schema: { type: 'string', example: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
      },
      'X-Refresh-Token': {
        description: 'Session refresh token (valid for 30 days)',
        schema: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid credentials (E005)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User does not exist (E003)',
    type: ErrorResponseDto,
  })
  async logIn(
    @Body() body: LogInInput,
    @Res({ passthrough: true }) response: Response
  ): Promise<NoDataSuccessResponseBody> {
    await this.authService.logIn(body.email, body.password, response)

    return new SuccessResponseBody(HttpStatus.OK, 'Login successful')
  }
}
