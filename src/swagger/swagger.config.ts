import { INestApplication } from '@nestjs/common'
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger'

export const SWAGGER_PATH = 'docs'
export const ACCESS_TOKEN_SECURITY_NAME = 'access-token'
export const REFRESH_TOKEN_SECURITY_NAME = 'refresh-token'

export function createSwaggerDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('MatchMetrics API')
    .setDescription(
      'REST API for MatchMetrics — manage championships, regions, teams, matches, and user sessions.\n\n' +
        '### Authentication\n' +
        'Sessions use two headers:\n' +
        '- `Authorization: Bearer <accessToken>` — short-lived JWT access token (5 minutes).\n' +
        '- `X-Refresh-Token: <refreshToken>` — long-lived session refresh token (30 days) used for automatic token rotation when the access token expires or is omitted, and required for logout.\n\n' +
        'Successful responses follow `SuccessResponseBody` (`statusCode`, `timestamp`, `message`, optional `data`). ' +
        'Error responses follow `ErrorResponseBody` (`statusCode`, `timestamp`, `errorCode`, `message`, optional `errors`).'
    )
    .setVersion('0.0.1')
    .addTag('Auth', 'User registration, login, logout, session status, and identity')
    .addTag('Users', 'Authenticated user account operations')
    .addTag('Admin', 'Administrative operations')
    .addTag('Championships', 'Championships listing, details, matches, and management')
    .addTag('Regions', 'Regions management')
    .addTag('Teams', 'Teams management')
    .addTag('Matches', 'Matches management')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access token (expires in 5 minutes)',
      },
      ACCESS_TOKEN_SECURITY_NAME
    )
    .addApiKey(
      {
        type: 'apiKey',
        name: 'X-Refresh-Token',
        in: 'header',
        description:
          'Session refresh token (expires in 30 days; used for automatic token rotation and logout)',
      },
      REFRESH_TOKEN_SECURITY_NAME
    )
    .build()

  return SwaggerModule.createDocument(app, config)
}

export function setupSwagger(app: INestApplication): void {
  const document = createSwaggerDocument(app)

  SwaggerModule.setup(SWAGGER_PATH, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
}
