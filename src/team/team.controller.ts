import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UsePipes,
} from '@nestjs/common'
import { TeamService } from './team.service'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger'
import { AdminOnly } from 'src/auth/auth.decorator'
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import {
  CreateTeamBody,
  createTeamSchema,
  DeleteTeamParams,
  deleteTeamParamsSchema,
  UpdateTeamBody,
  UpdateTeamParamsSchema,
  updateTeamSchema,
} from './team.schema'
import { CreateTeamBodyDto, UpdateTeamBodyDto } from './team.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Teams')
@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @AdminOnly()
  @Post()
  @UsePipes(new ZodValidationPipe(createTeamSchema))
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Create a new team (Admin only)' })
  @ApiBody({ type: CreateTeamBodyDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Team created successfully',
    type: NoDataSuccessResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized (E004)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Team slug already in use (E015)',
    type: ErrorResponseDto,
  })
  async createTeam(@Body() body: CreateTeamBody): Promise<NoDataSuccessResponseBody> {
    const { name, slug, shield } = body

    await this.teamService.createTeam(name, slug, shield)

    return new SuccessResponseBody(HttpStatus.CREATED, 'Team created successfully')
  }

  @AdminOnly()
  @Put(':slug')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Update a team by slug (Admin only)' })
  @ApiParam({ name: 'slug', type: String, example: 'flamengo' })
  @ApiBody({ type: UpdateTeamBodyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Team updated successfully',
    type: NoDataSuccessResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized (E004)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Team not found (E014)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Team slug already in use (E015)',
    type: ErrorResponseDto,
  })
  async updateTeam(
    @Param(new ZodValidationPipe(updateTeamSchema)) params: UpdateTeamParamsSchema,
    @Body(new ZodValidationPipe(updateTeamSchema)) body: UpdateTeamBody
  ): Promise<NoDataSuccessResponseBody> {
    const { name, newSlug, shield } = body

    await this.teamService.updateTeam(params.slug, name, newSlug, shield)

    return new SuccessResponseBody(HttpStatus.OK, 'Team updated successfully')
  }

  @AdminOnly()
  @Delete(':slug')
  @UsePipes(new ZodValidationPipe(deleteTeamParamsSchema))
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Delete a team by slug (Admin only)' })
  @ApiParam({ name: 'slug', type: String, example: 'flamengo' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Team deleted successfully',
    type: NoDataSuccessResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Role unauthorized (E004)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Team not found (E014)',
    type: ErrorResponseDto,
  })
  async deleteTeam(@Param() params: DeleteTeamParams): Promise<NoDataSuccessResponseBody> {
    await this.teamService.deleteTeam(params.slug)

    return new SuccessResponseBody(HttpStatus.OK, 'Team deleted successfully')
  }
}
