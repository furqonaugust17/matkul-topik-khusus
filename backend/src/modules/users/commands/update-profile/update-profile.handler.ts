import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UpdateProfileCommand } from './update-profile.command';
import { PrismaService } from '../../../../prisma/prisma.service';

@CommandHandler(UpdateProfileCommand)
export class UpdateProfileHandler implements ICommandHandler<UpdateProfileCommand> {
  constructor(private readonly prisma: PrismaService) {}

  private excludePassword(user: any) {
    if (user) {
      delete user.passwordHash;
      delete user.emailVerificationToken;
      delete user.resetPasswordToken;
      delete user.resetPasswordExpiry;
    }
    return user;
  }

  async execute(command: UpdateProfileCommand) {
    const { userId, dto } = command;
    
    const user = await this.prisma.user.update({
      where: { id: userId, isDeleted: false },
      data: dto,
    });
    
    return this.excludePassword(user);
  }
}
