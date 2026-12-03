import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['BORROWED', 'REJECTED'],
  REJECTED: [],
  BORROWED: ['RETURNED'],
  RETURNED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: number, dto: CreateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: dto.bookIds } },
        select: { id: true },
      });
      if (books.length !== dto.bookIds.length) {
        throw new BadRequestException('One or more selected books do not exist');
      }

      const requests = [];
      for (const bookId of dto.bookIds) {
        requests.push(await transaction.borrowRequest.create({
          data: { userId, bookId },
          include: { book: true },
        }));
      }
      return requests;
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestedAt: 'desc' },
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} was not found`);
    }
    if (!ALLOWED_TRANSITIONS[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change a ${request.status} borrow request to ${dto.status}`,
      );
    }

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };
    if (dto.status === BorrowStatus.BORROWED) {
      const borrowedAt = new Date();
      data.borrowedAt = borrowedAt;
      data.dueDate = new Date(borrowedAt.getTime() + LOAN_PERIOD_DAYS * MILLISECONDS_PER_DAY);
    }

    if (dto.status === BorrowStatus.RETURNED) {
      if (!request.borrowedAt || !request.dueDate) {
        throw new BadRequestException('The book must be checked out before it can be returned');
      }
      const returnedAt = dto.returnDate ? new Date(dto.returnDate) : new Date();
      if (returnedAt < request.borrowedAt) {
        throw new BadRequestException('Return date cannot be before checkout');
      }
      data.returnedAt = returnedAt;
      data.fineAmount = calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: true },
    });
  }
}
