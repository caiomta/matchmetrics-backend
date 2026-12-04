import { Body, Controller, Delete, HttpCode, HttpStatus, Req, Res, UsePipes } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger'
import { Authenticated } from 'src/auth/auth.decorator'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { deleteMeSchema, DeleteMeBody } from './user.schema'
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe'
import { UserService } from './user.service'
import { Request, Response } from 'express'
import { DeleteMeBodyDto } from './user.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Authenticated()
  @Delete('me')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(deleteMeSchema))
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({
    summary: 'Delete the authenticated user account (Authenticated)',
    description:
      'Validates the current password, logs out the session (`X-Refresh-Token` required by logout), and deletes the user.',
  })
  @ApiBody({ type: DeleteMeBodyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User deleted successfully',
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
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized (E004) or invalid credentials (E005)',
    type: ErrorResponseDto,
  })
  async deleteMe(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: DeleteMeBody
  ): Promise<NoDataSuccessResponseBody> {
    await this.userService.deleteMe(request, response, body.password)

    return new SuccessResponseBody(HttpStatus.OK, 'User deleted successfully')
  }
}
