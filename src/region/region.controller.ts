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
  CreateRegionBody,
  createRegionSchema,
  deleteRegionParamsSchema,
  UpdateRegionBody,
  UpdateRegionParams,
  updateRegionParamsSchema,
  updateRegionSchema,
} from './region.schema'
import SuccessResponseBody, {
  NoDataSuccessResponseBody,
} from 'src/common/response-bodies/success-response-body'
import { RegionService } from './region.service'
import { DeleteChampionshipParams } from 'src/championship/championship.schema'
import { CreateRegionBodyDto, UpdateRegionBodyDto } from './region.swagger'
import { ErrorResponseDto, NoDataSuccessResponseDto } from 'src/swagger/common.swagger'
import { ACCESS_TOKEN_SECURITY_NAME, REFRESH_TOKEN_SECURITY_NAME } from 'src/swagger/swagger.config'

@ApiTags('Regions')
@Controller('region')
export class RegionController {
  constructor(private readonly regionService: RegionService) {}

  @AdminOnly()
  @Post()
  @UsePipes(new ZodValidationPipe(createRegionSchema))
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Create a new region (Admin only)' })
  @ApiBody({ type: CreateRegionBodyDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Region created successfully',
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
    description: 'Region slug already in use (E013)',
    type: ErrorResponseDto,
  })
  async createRegion(@Body() body: CreateRegionBody): Promise<NoDataSuccessResponseBody> {
    const { name, slug, flag } = body

    await this.regionService.createRegion(name, slug, flag)

    return new SuccessResponseBody(HttpStatus.CREATED, 'Region created successfully')
  }

  @AdminOnly()
  @Put(':slug')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Update a region by slug (Admin only)' })
  @ApiParam({ name: 'slug', type: String, example: 'brazil' })
  @ApiBody({ type: UpdateRegionBodyDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Region updated successfully',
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
    description: 'Region slug already in use (E013)',
    type: ErrorResponseDto,
  })
  async updateRegion(
    @Param(new ZodValidationPipe(updateRegionParamsSchema)) params: UpdateRegionParams,
    @Body(new ZodValidationPipe(updateRegionSchema)) body: UpdateRegionBody
  ): Promise<NoDataSuccessResponseBody> {
    const { slug } = params
    const { name, newSlug, flag } = body

    await this.regionService.updateRegion(slug, name, newSlug, flag)

    return new SuccessResponseBody(HttpStatus.OK, 'Region updated successfully')
  }

  @AdminOnly()
  @Delete(':slug')
  @UsePipes(new ZodValidationPipe(deleteRegionParamsSchema))
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth(ACCESS_TOKEN_SECURITY_NAME)
  @ApiSecurity(REFRESH_TOKEN_SECURITY_NAME)
  @ApiOperation({ summary: 'Delete a region by slug (Admin only)' })
  @ApiParam({ name: 'slug', type: String, example: 'brazil' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Region deleted successfully',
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
  async deleteRegion(@Param() params: DeleteChampionshipParams) {
    const { slug } = params

    await this.regionService.deleteRegion(slug)

    return new SuccessResponseBody(HttpStatus.OK, 'Region deleted successfully')
  }
}
