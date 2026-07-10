import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { EmailModule } from '../email/email.module';
import { RabbitmqModule } from '../rabbitmq/rabbitmq.module';
import { RegisterCommandHandler } from './commands/register.handler';
import { VerifyEmailCommandHandler } from './commands/verify-email.handler';
import { ResendVerificationCommandHandler } from './commands/resend-verification.handler';

import { LoginCommandHandler } from './commands/login.handler';
import { RefreshTokenCommandHandler } from './commands/refresh-token.handler';
import { LogoutCommandHandler } from './commands/logout.handler';
import { ForgotPasswordCommandHandler } from './commands/forgot-password.handler';
import { ResetPasswordCommandHandler } from './commands/reset-password.handler';
import { ChangePasswordCommandHandler } from './commands/change-password.handler';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { TokenService } from './services/token.service';

const CommandHandlers = [
  RegisterCommandHandler,
  VerifyEmailCommandHandler,
  ResendVerificationCommandHandler,
  LoginCommandHandler,
  RefreshTokenCommandHandler,
  LogoutCommandHandler,
  ForgotPasswordCommandHandler,
  ResetPasswordCommandHandler,
  ChangePasswordCommandHandler,
];

const Strategies = [JwtStrategy, JwtRefreshStrategy];

@Module({
  imports: [
    CqrsModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_ACCESS_SECRET', 'access_secret_123'),
        signOptions: { expiresIn: '15m' }, // Requirement: 15 minutes
      }),
    }),
    EmailModule,
    RabbitmqModule,
  ],
  controllers: [AuthController],
  providers: [...CommandHandlers, ...Strategies, TokenService],
})
export class AuthModule {}
