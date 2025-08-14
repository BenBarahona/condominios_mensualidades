'use client';

import { useEffect } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const condoSchema = z.object({
  code: z
    .string()
    .min(1, 'Code is required')
    .max(20, 'Code must be less than 20 characters'),
  size: z
    .number()
    .min(1, 'Size must be greater than 0')
    .max(10000, 'Size must be reasonable'),
  ownerId: z.string().min(1, 'Owner is required'),
});

type CondoFormData = z.infer<typeof condoSchema>;

interface Owner {
  id: string;
  name: string;
}

interface CondoFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CondoFormData) => Promise<void>;
  owners: Owner[];
  isLoading?: boolean;
  editCondo?: {
    id: string;
    code: string;
    size: number;
    ownerId: string;
  } | null;
}

export function CondoForm({
  open,
  onOpenChange,
  onSubmit,
  owners,
  isLoading = false,
  editCondo = null,
}: CondoFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<CondoFormData>({
    resolver: zodResolver(condoSchema),
  });

  // Reset form values when editCondo changes
  useEffect(() => {
    if (editCondo) {
      reset({
        code: editCondo.code,
        size: editCondo.size,
        ownerId: editCondo.ownerId,
      });
    } else {
      reset({
        code: '',
        size: 0,
        ownerId: '',
      });
    }
  }, [editCondo, reset]);

  const handleFormSubmit = async (data: CondoFormData) => {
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
            {editCondo ? 'Edit Condo' : 'Add New Condo'}
          </DialogTitle>
          <DialogDescription>
            {editCondo
              ? 'Update the condo information below.'
              : 'Enter the condo information below and select the owner.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">
                Code
              </Label>
              <div className="col-span-3">
                <Input
                  id="code"
                  placeholder="e.g., A-101, B-205"
                  {...register('code')}
                  className={errors.code ? 'border-red-500' : ''}
                />
                {errors.code && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.code.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="size" className="text-right">
                Size (m²)
              </Label>
              <div className="col-span-3">
                <Input
                  id="size"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 98.5"
                  {...register('size', { valueAsNumber: true })}
                  className={errors.size ? 'border-red-500' : ''}
                />
                {errors.size && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.size.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="ownerId" className="text-right">
                Owner
              </Label>
              <div className="col-span-3">
                <Controller
                  name="ownerId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        className={errors.ownerId ? 'border-red-500' : ''}
                      >
                        <SelectValue placeholder="Select an owner" />
                      </SelectTrigger>
                      <SelectContent>
                        {owners.map((owner) => (
                          <SelectItem key={owner.id} value={owner.id}>
                            {owner.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.ownerId && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.ownerId.message}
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
                ? editCondo
                  ? 'Updating...'
                  : 'Adding...'
                : editCondo
                  ? 'Update Condo'
                  : 'Add Condo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
