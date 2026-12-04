import { Controller, HttpCode, HttpStatus, Param, Post } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger'
import { AdminOnly } from 'src/auth/auth.decorator'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe'
import { PromoteUserParams, promoteUserParamsSchema } from './admin.schema'
import { AdminService } from './admin.service'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @AdminOnly()
  @Post('promote-user/:email')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Promote a user to admin by email (Admin only)' })
  @ApiParam({ name: 'email', type: String, example: 'user@example.com' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User promoted successfully',
    type: NoDataSuccessResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002) or user already has this role (E007)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized (E004)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User does not exist (E003)',
    type: ErrorResponseDto,
  })
  async promoteUser(
    @Param(new ZodValidationPipe(promoteUserParamsSchema)) params: PromoteUserParams
  ): Promise<NoDataSuccessResponseBody> {
    await this.adminService.promoteToAdmin(params.email)

    return new SuccessResponseBody(HttpStatus.OK, 'User promoted successfully')
  }
}
