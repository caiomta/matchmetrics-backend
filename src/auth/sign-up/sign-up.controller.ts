import { Body, Controller, HttpCode, HttpStatus, Post, UsePipes } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe'
import signUpSchema, { SignUpInput } from './sign-up.schema'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { AuthService } from '../auth.service'
import { Public } from '../auth.decorator'
import { SignUpBodyDto } from '../auth.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'

@ApiTags('Auth')
@Controller('sign-up')
export class SignUpController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post()
  @UsePipes(new ZodValidationPipe(signUpSchema))
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user account (Public)' })
  @ApiBody({ type: SignUpBodyDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User created successfully',
    type: NoDataSuccessResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email already in use (E001)',
    type: ErrorResponseDto,
  })
  async signUp(@Body() body: SignUpInput): Promise<NoDataSuccessResponseBody> {
    await this.authService.signUp(body.email, body.password)

    return new SuccessResponseBody(HttpStatus.CREATED, 'User created successfully')
  }
}
