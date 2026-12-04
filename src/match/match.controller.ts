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
import { MatchService } from './match.service'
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
import {
  CreateMatchBody,
  createMatchSchema,
  DeleteMatchParams,
  deleteMatchParamsSchema,
  UpdateMatchBody,
  UpdateMatchParams,
  updateMatchParamsSchema,
  updateMatchSchema,
} from './match.schema'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { CreateMatchBodyDto, CreateMatchResponseDto, UpdateMatchBodyDto } from './match.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Matches')
@Controller('match')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @AdminOnly()
  @Post()
  @UsePipes(new ZodValidationPipe(createMatchSchema))
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Create a new match (Admin only)' })
  @ApiBody({ type: CreateMatchBodyDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Match created successfully',
    type: CreateMatchResponseDto,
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
    description: 'Championship not found (E010) or team not found (E014)',
    type: ErrorResponseDto,
  })
  async createMatch(@Body() body: CreateMatchBody): Promise<SuccessResponseBody<{ id: string }>> {
    const { championshipSlug, homeTeam, awayTeam, date } = body

    const data = await this.matchService.createMatch(championshipSlug, homeTeam, awayTeam, date)

    return new SuccessResponseBody(HttpStatus.CREATED, 'Match created successfully', data)
  }

  @AdminOnly()
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Update a match by ID (Admin only)' })
  @ApiParam({ name: 'id', type: String, example: 'cm0x1y2z30003abc123def456' })
  @ApiBody({ type: UpdateMatchBodyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Match updated successfully',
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
    description: 'Match not found (E016), championship not found (E010), or team not found (E014)',
    type: ErrorResponseDto,
  })
  async updateMatch(
    @Param(new ZodValidationPipe(updateMatchParamsSchema)) params: UpdateMatchParams,
    @Body(new ZodValidationPipe(updateMatchSchema)) body: UpdateMatchBody
  ): Promise<NoDataSuccessResponseBody> {
    const { championshipSlug, homeTeam, awayTeam, date } = body

    await this.matchService.updateMatch(params.id, championshipSlug, homeTeam, awayTeam, date)

    return new SuccessResponseBody(HttpStatus.OK, 'Match updated successfully')
  }

  @AdminOnly()
  @Delete(':id')
  @UsePipes(new ZodValidationPipe(deleteMatchParamsSchema))
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Delete a match by ID (Admin only)' })
  @ApiParam({ name: 'id', type: String, example: 'cm0x1y2z30003abc123def456' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Match deleted successfully',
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
    description: 'Match not found (E016)',
    type: ErrorResponseDto,
  })
  async deleteMatch(@Param() params: DeleteMatchParams): Promise<NoDataSuccessResponseBody> {
    await this.matchService.deleteMatch(params.id)

    return new SuccessResponseBody(HttpStatus.OK, 'Match deleted successfully')
  }
}
