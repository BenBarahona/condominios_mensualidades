import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const updateCondoSchema = z.object({
  code: z.string().min(1, 'Code is required').max(20, 'Code must be less than 20 characters'),
  size: z.number().min(1, 'Size must be greater than 0').max(10000, 'Size must be reasonable'),
  ownerId: z.string().uuid('Invalid owner ID'),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const validatedData = updateCondoSchema.parse(body);
    const { id } = params;

    // Check if condo exists
    const existingCondo = await prisma.condo.findUnique({
      where: { id },
    });

    if (!existingCondo) {
      return NextResponse.json(
        { error: 'Condo not found' },
        { status: 404 }
      );
    }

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

    // Check if condo code already exists (excluding current condo)
    const duplicateCondo = await prisma.condo.findFirst({
      where: {
        code: validatedData.code,
        id: { not: id },
      },
    });

    if (duplicateCondo) {
      return NextResponse.json(
        { error: 'Condo code already exists' },
        { status: 409 }
      );
    }

    const updatedCondo = await prisma.condo.update({
      where: { id },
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

    return NextResponse.json(updatedCondo);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Error updating condo:', error);
    return NextResponse.json(
      { error: 'Failed to update condo' },
      { status: 500 }
    );
  }
} 