import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Category, insertCategorySchema } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Loader2, 
  AlertTriangle,
  Tag
} from 'lucide-react';
import { z } from 'zod';

const categoryFormSchema = insertCategorySchema.extend({
  id: z.number().optional(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryManagerProps {
  directAdmin?: boolean;
}

export default function CategoryManager({ directAdmin = false }: CategoryManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormValues>({
    name: '',
    icon: '',
    active: true,
  });
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch categories
  const { data: categories, isLoading, error, refetch } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Create/Update category mutation
  const { mutate: saveCategory, isPending: isSaving } = useMutation<Category, Error, CategoryFormValues>({
    mutationFn: async (data: CategoryFormValues) => {
      const directAdminParam = directAdmin ? '?directAdmin=true' : '';
      let response: Response;
      
      if (editingCategory) {
        response = await apiRequest('PUT', `/api/categories/${editingCategory.id}${directAdminParam}`, {
          name: data.name,
          icon: data.icon,
          active: data.active,
        });
      } else {
        response = await apiRequest('POST', `/api/categories${directAdminParam}`, {
          name: data.name,
          icon: data.icon,
          active: data.active,
        });
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save category');
      }
      
      return response.json();
    },
    onSuccess: async (data: Category) => {
      // Optimistically update the cache immediately
      if (editingCategory) {
        // Update existing category
        queryClient.setQueryData(['/api/categories'], (oldData: Category[] | undefined) => {
          if (!oldData) return oldData;
          return oldData.map(category => category.id === editingCategory.id ? data : category);
        });
      } else {
        // Add new category
        queryClient.setQueryData(['/api/categories'], (oldData: Category[] | undefined) => {
          if (!oldData) return [data];
          return [...oldData, data];
        });
      }
      // Refetch to ensure consistency
      await refetch();
      toast({
        title: editingCategory ? "Category updated" : "Category created",
        description: `${data.name} has been ${editingCategory ? 'updated' : 'added'} successfully.`,
      });
      closeDialog();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save category",
        variant: "destructive",
      });
    }
  });

  // Delete category mutation
  const { mutate: deleteCategory, isPending: isDeleting } = useMutation<void, Error, number>({
    mutationFn: async (id: number) => {
      const directAdminParam = directAdmin ? '?directAdmin=true' : '';
      console.log(`Attempting to delete category ${id}`);
      const response = await apiRequest('DELETE', `/api/categories/${id}${directAdminParam}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete category');
      }
      
      return response.json();
    },
    onSuccess: async (data, variables) => {
      console.log(`Successfully deleted category ${variables}`);
      // Immediately update the local cache by removing the deleted category
      queryClient.setQueryData(['/api/categories'], (oldData: Category[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.filter(category => category.id !== variables);
      });
      // Also refetch to ensure we have the latest data
      await refetch();
      toast({
        title: "Category deleted",
        description: "Category has been removed successfully.",
      });
      setDeleteConfirmId(null);
    },
    onError: async (error, variables) => {
      console.error(`Failed to delete category ${variables}:`, error);
      
      // If it's a 404 error, the category was already deleted - update the cache
      if (error instanceof Error && error.message.includes('404')) {
        console.log(`Category ${variables} was already deleted, updating cache`);
        queryClient.setQueryData(['/api/categories'], (oldData: Category[] | undefined) => {
          if (!oldData) return oldData;
          return oldData.filter(category => category.id !== variables);
        });
        await refetch();
        toast({
          title: "Category not found",
          description: "This category was already deleted. Updated the list.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete category",
          variant: "destructive",
        });
      }
      setDeleteConfirmId(null);
    }
  });

  const openCreateDialog = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      icon: '',
      active: true,
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      icon: category.icon,
      active: category.active,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      icon: '',
      active: true,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Category name is required.",
        variant: "destructive",
      });
      return;
    }

    saveCategory(formData);
  };

  const handleDelete = (id: number) => {
    setDeleteConfirmId(id);
  };

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <AlertTriangle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load categories</h3>
            <p className="text-gray-600 dark:text-gray-400">
              There was an error loading the categories. Please try again.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="h-5 w-5" />
            <CardTitle>Category Management</CardTitle>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Category
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-12 w-12 rounded" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-[200px]" />
                  <Skeleton className="h-3 w-[150px]" />
                </div>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </div>
        ) : categories && categories.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Icon</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      {category.icon ? (
                        <img 
                          src={category.icon} 
                          alt={category.name} 
                          className="w-8 h-8 object-contain"
                        />
                      ) : (
                        <Tag className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      category.active 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {category.active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(category)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(category.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8">
            <Tag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No categories found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Get started by creating your first category.
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Category Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Beach, Mountain, City"
                  required
                />
              </div>
              <div>
                <Label htmlFor="icon">Icon URL</Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="https://example.com/icon.png"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Enter a URL for the category icon image
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active ?? true}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="active">Active</Label>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingCategory ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Category</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p>Are you sure you want to delete this category? This action cannot be undone.</p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => {
                  if (!isDeleting && deleteConfirmId) {
                    // Verify category still exists before deleting
                    const categoryExists = categories?.find(c => c.id === deleteConfirmId);
                    if (categoryExists) {
                      deleteCategory(deleteConfirmId);
                    } else {
                      console.log(`Category ${deleteConfirmId} no longer exists, refreshing list`);
                      refetch();
                      setDeleteConfirmId(null);
                      toast({
                        title: "Category not found",
                        description: "This category has already been deleted.",
                        variant: "destructive",
                      });
                    }
                  }
                }}
                disabled={isDeleting}
              >
                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Delete
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}