'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const ownerSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
});

type OwnerFormData = z.infer<typeof ownerSchema>;

interface OwnerFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: OwnerFormData) => Promise<void>;
  isLoading?: boolean;
  editOwner?: {
    id: string;
    name: string;
  } | null;
}

export function OwnerForm({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  editOwner = null,
}: OwnerFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<OwnerFormData>({
    resolver: zodResolver(ownerSchema),
  });

  // Reset form values when editOwner changes
  useEffect(() => {
    if (editOwner) {
      reset({ name: editOwner.name });
    } else {
      reset({ name: '' });
    }
  }, [editOwner, reset]);

  const handleFormSubmit = async (data: OwnerFormData) => {
    try {
      await onSubmit(data);
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {editOwner ? 'Edit Owner' : 'Add New Owner'}
          </DialogTitle>
          <DialogDescription>
            {editOwner
              ? "Update the owner's information below."
              : "Enter the owner's information below. This owner can be assigned to multiple condos."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <div className="col-span-3">
                <Input
                  id="name"
                  placeholder="Enter owner's full name"
                  {...register('name')}
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? editOwner
                  ? 'Updating...'
                  : 'Adding...'
                : editOwner
                  ? 'Update Owner'
                  : 'Add Owner'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
