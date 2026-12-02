import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

interface FindBooksQuery {
  genreId?: string;
  search?: string;
  page?: string;
  limit?: string;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createBookDto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: createBookDto,
        include: { genre: true },
      });
    } catch (error) {
      this.throwForBookConstraint(error);
      throw error;
    }
  }

  findAll(query: FindBooksQuery = {}) {
    const genreId = query.genreId === undefined ? undefined : this.toPositiveInt(query.genreId, 'genreId');
    const page = query.page === undefined ? 1 : this.toPositiveInt(query.page, 'page');
    const limit = query.limit === undefined ? 10 : this.toPositiveInt(query.limit, 'limit');

    const where: Prisma.BookWhereInput = {};
    if (genreId !== undefined) {
      where.genreId = genreId;
    }
    if (query.search?.trim()) {
      where.OR = [
        { title: { contains: query.search.trim() } },
        { author: { contains: query.search.trim() } },
      ];
    }

    return this.prisma.book.findMany({
      where,
      include: { genre: true },
      orderBy: { id: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book ${id} was not found`);
    }
    return book;
  }

  async update(id: number, updateBookDto: UpdateBookDto) {
    try {
      return await this.prisma.book.update({
        where: { id },
        data: updateBookDto,
        include: { genre: true },
      });
    } catch (error) {
      this.throwForBookConstraint(error, id);
      throw error;
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException(`Book ${id} was not found`);
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('Cannot delete a book that still has reviews');
      }
      throw error;
    }
  }

  private toPositiveInt(value: string, field: string): number {
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      throw new BadRequestException(`${field} must be a positive integer`);
    }
    if (field === 'limit' && parsed > 100) {
      throw new BadRequestException('limit cannot exceed 100');
    }
    return parsed;
  }

  private throwForBookConstraint(error: unknown, id?: number): void {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return;
    }
    if (error.code === 'P2025') {
      throw new NotFoundException(`Book ${id} was not found`);
    }
    if (error.code === 'P2002') {
      throw new ConflictException('A book with this ISBN already exists');
    }
    if (error.code === 'P2003') {
      throw new BadRequestException('The specified genre does not exist');
    }
  }
}
