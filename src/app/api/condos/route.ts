import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const createCondoSchema = z.object({
  code: z.string().min(1, 'Code is required').max(20, 'Code must be less than 20 characters'),
  size: z.number().min(1, 'Size must be greater than 0').max(10000, 'Size must be reasonable'),
  ownerId: z.string().uuid('Invalid owner ID'),
});

export async function GET() {
  try {
    const condos = await prisma.condo.findMany({
      include: {
        owner: true,
        documents: true,
        _count: {
          select: {
            documents: true,
          },
        },
      },
      orderBy: {
        code: 'asc',
      },
    });

    return NextResponse.json(condos);
  } catch (error) {
    console.error('Error fetching condos:', error);
    return NextResponse.json(
      { error: 'Failed to fetch condos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createCondoSchema.parse(body);

    // Check if owner exists
    const owner = await prisma.owner.findUnique({
      where: { id: validatedData.ownerId },
    });

    if (!owner) {
      return NextResponse.json(
        { error: 'Owner not found' },
        { status: 404 }
      );
    }

    // Check if condo code already exists
    const existingCondo = await prisma.condo.findUnique({
      where: { code: validatedData.code },
    });

    if (existingCondo) {
      return NextResponse.json(
        { error: 'Condo code already exists' },
        { status: 409 }
      );
    }

    const condo = await prisma.condo.create({
      data: {
        code: validatedData.code,
        size: validatedData.size,
        ownerId: validatedData.ownerId,
      },
      include: {
        owner: true,
        documents: true,
        _count: {
          select: {
            documents: true,
          },
        },
      },
    });

    return NextResponse.json(condo, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error creating condo:', error);
    return NextResponse.json(
      { error: 'Failed to create condo' },
      { status: 500 }
    );
  }
} 