import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  create(userId: number, dto: CreateBookingDto) {
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    if (startsAt >= endsAt) {
      throw new BadRequestException('Booking end time must be after its start time');
    }
    if (startsAt <= new Date()) {
      throw new BadRequestException('Booking start time must be in the future');
    }

    return this.prisma.$transaction(async (transaction) => {
      const space = await transaction.space.findFirst({
        where: { id: dto.spaceId, isActive: true },
        select: { id: true },
      });
      if (!space) {
        throw new NotFoundException(`Active space ${dto.spaceId} was not found`);
      }

      const conflict = await transaction.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          status: { not: BookingStatus.CANCELLED },
          startsAt: { lt: endsAt },
          endsAt: { gt: startsAt },
        },
        select: { id: true },
      });
      if (conflict) {
        throw new ConflictException('This space is already booked for part of that time');
      }

      return transaction.booking.create({
        data: {
          userId,
          spaceId: dto.spaceId,
          startsAt,
          endsAt,
        },
        include: { space: true },
      });
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: { startsAt: 'asc' },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}
