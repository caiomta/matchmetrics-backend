import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UsePipes,
} from '@nestjs/common'
import {
  ChampionshipService,
  ChampionshipWithRegion,
  ChampionshipWithCountryAndFavoritedStatus,
  MatchWithTeams,
} from './championship.service'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe'
import {
  CreateChampionshipBody,
  createChampionshipSchema,
  GetChampionshipBySlugParams,
  getChampionshipBySlugParamsSchema,
  GetChampionshipMatchesParams,
  getChampionshipMatchesParamsSchema,
  GetChampionshipMatchesQuery,
  getChampionshipMatchesQuerySchema,
  GetChampionshipsQuery,
  getChampionshipsQuerySchema,
  UpdateChampionshipBody,
  updateChampionshipSchema,
  UpdateChampionshipParams,
  updateChampionshipParamsSchema,
  DeleteChampionshipParams,
  deleteChampionshipParamsSchema,
} from './championship.schema'
import { Request } from 'express'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger'
import { AdminOnly, Public } from 'src/auth/auth.decorator'
import {
  ChampionshipDetailResponseDto,
  ChampionshipListResponseDto,
  ChampionshipMatchesResponseDto,
  CreateChampionshipBodyDto,
  UpdateChampionshipBodyDto,
} from './championship.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Championships')
@Controller('championships')
export class ChampionshipController {
  constructor(private readonly championshipsService: ChampionshipService) {}

  @Public()
  @Get()
  @UsePipes(new ZodValidationPipe(getChampionshipsQuerySchema))
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({
    summary: 'List championships with optional filters (Public)',
    description:
      'Authentication headers are optional, unless the `favorited` query parameter is provided (`E006` if unauthenticated).',
  })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Filter by name' })
  @ApiQuery({ name: 'year', required: false, type: Number, description: 'Filter by season year' })
  @ApiQuery({
    name: 'regionSlug',
    required: false,
    type: String,
    description: 'Filter by region slug',
  })
  @ApiQuery({
    name: 'favorited',
    required: false,
    enum: ['true', 'false'],
    description: 'Requires authentication',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (10 items per page)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Championships fetched successfully',
    type: ChampionshipListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Parameter favorited requires authentication (E006)',
    type: ErrorResponseDto,
  })
  async getAllChampionships(
    @Req() request: Request,
    @Query() query: GetChampionshipsQuery
  ): Promise<SuccessResponseBody<ChampionshipWithCountryAndFavoritedStatus[]>> {
    const championships = await this.championshipsService.getAllChampionships(request, query)

    return new SuccessResponseBody(
      HttpStatus.OK,
      'Championships fetched successfully',
      championships
    )
  }

  @Public()
  @Get('/:slug')
  @UsePipes(new ZodValidationPipe(getChampionshipBySlugParamsSchema))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a championship by slug (Public)' })
  @ApiParam({ name: 'slug', type: String, example: 'brasileirao-2025' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Championship fetched successfully',
    type: ChampionshipDetailResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Championship not found (E010)',
    type: ErrorResponseDto,
  })
  async getChampionshipBySlug(
    @Param() params: GetChampionshipBySlugParams
  ): Promise<SuccessResponseBody<ChampionshipWithRegion>> {
    const championship = await this.championshipsService.getChampionshipBySlug(params.slug)

    return new SuccessResponseBody(HttpStatus.OK, 'Championship fetched successfully', championship)
  }

  @Public()
  @Get('/:slug/matches')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List matches in a championship (Public)' })
  @ApiParam({ name: 'slug', type: String, example: 'brasileirao-2025' })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Filter by home or away team name',
  })
  @ApiQuery({
    name: 'minDate',
    required: false,
    type: String,
    format: 'date-time',
    description: 'Minimum match date',
  })
  @ApiQuery({
    name: 'maxDate',
    required: false,
    type: String,
    format: 'date-time',
    description: 'Maximum match date',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (10 items per page)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Matches fetched successfully',
    type: ChampionshipMatchesResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error (E002)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Championship not found (E010)',
    type: ErrorResponseDto,
  })
  async getChampionshipMatches(
    @Param(new ZodValidationPipe(getChampionshipMatchesParamsSchema))
    params: GetChampionshipMatchesParams,
    @Query(new ZodValidationPipe(getChampionshipMatchesQuerySchema))
    query: GetChampionshipMatchesQuery
  ): Promise<SuccessResponseBody<MatchWithTeams[]>> {
    const matches = await this.championshipsService.getChampionshipMatches(params.slug, query)

    return new SuccessResponseBody(HttpStatus.OK, 'Matches fetched successfully', matches)
  }

  @AdminOnly()
  @Post()
  @UsePipes(new ZodValidationPipe(createChampionshipSchema))
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Create a new championship (Admin only)' })
  @ApiBody({ type: CreateChampionshipBodyDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Championship created successfully',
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
    description: 'Region not found (E012)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Championship slug already in use (E011)',
    type: ErrorResponseDto,
  })
  async createChampionship(
    @Body() body: CreateChampionshipBody
  ): Promise<NoDataSuccessResponseBody> {
    const { name, slug, season, regionSlug } = body
    await this.championshipsService.createChampionship(name, slug, season, regionSlug)

    return new SuccessResponseBody(HttpStatus.CREATED, 'Championship created successfully')
  }

  @AdminOnly()
  @Put(':slug')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Update a championship by slug (Admin only)' })
  @ApiParam({ name: 'slug', type: String, example: 'brasileirao-2025' })
  @ApiBody({ type: UpdateChampionshipBodyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Championship updated successfully',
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
    description: 'Championship not found (E010) or region not found (E012)',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Championship slug already in use (E011)',
    type: ErrorResponseDto,
  })
  async updateChampionship(
    @Param(new ZodValidationPipe(updateChampionshipParamsSchema)) params: UpdateChampionshipParams,
    @Body(new ZodValidationPipe(updateChampionshipSchema)) body: UpdateChampionshipBody
  ): Promise<NoDataSuccessResponseBody> {
    const { slug } = params
    const { name, newSlug, season, regionSlug } = body

    await this.championshipsService.updateChampionship(slug, name, newSlug, season, regionSlug)

    return new SuccessResponseBody(HttpStatus.OK, 'Championship updated successfully')
  }

  @AdminOnly()
  @Delete(':slug')
  @UsePipes(new ZodValidationPipe(deleteChampionshipParamsSchema))
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Delete a championship by slug (Admin only)' })
  @ApiParam({ name: 'slug', type: String, example: 'brasileirao-2025' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Championship deleted successfully',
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
    description: 'Championship not found (E010)',
    type: ErrorResponseDto,
  })
  async deleteChampionship(
    @Param() params: DeleteChampionshipParams
  ): Promise<NoDataSuccessResponseBody> {
    const { slug } = params

    await this.championshipsService.deleteChampionship(slug)

    return new SuccessResponseBody(HttpStatus.OK, 'Championship deleted successfully')
  }
}
