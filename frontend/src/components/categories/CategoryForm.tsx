import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateCategory, useUpdateCategory } from '@/hooks/useCategories';
import { categorySchema, CategoryInput } from '@/lib/validators';
import { Category } from '@/types/category.types';


const COLOR_OPTIONS = ['#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#6366F1', '#10B981', '#14B8A6', '#F97316', '#22C55E', '#0EA5E9', '#6B7280', '#EF4444'];

interface CategoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category;
}

export function CategoryForm({ open, onOpenChange, category }: CategoryFormProps) {
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const isEditing = !!category;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      color: '#6B7280',
    },
  });


  const selectedColor = watch('color');

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        color: category.color,
      });
    } else {
      reset({
        name: '',
        color: '#6B7280',
      });
    }
  }, [category, reset]);

  const onSubmit = (data: CategoryInput) => {
    if (isEditing) {
      updateMutation.mutate(
        { id: category.id, data },
        { onSuccess: () => onOpenChange(false) }
      );
    } else {
      createMutation.mutate(data, { onSuccess: () => onOpenChange(false) });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Budget' : 'Create Budget'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Budget name"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>



          <div className="space-y-2">
            <Label>Color</Label>
            <div className="grid grid-cols-6 gap-2">
              {COLOR_OPTIONS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setValue('color', color)}
                  className={`h-10 w-10 rounded-md transition-all ${selectedColor === color
                    ? 'ring-2 ring-foreground/30 scale-105'
                    : ''
                    }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
            <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: selectedColor }} />
            <span className="text-xs font-bold text-foreground tracking-tight">{watch('name') || 'Allocated Asset Preview'}</span>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl font-semibold border-border shadow-sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1 h-10 rounded-xl font-semibold bg-foreground text-background hover:bg-foreground/90 shadow-sm" disabled={isPending}>
              {isPending ? 'Saving...' : isEditing ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
