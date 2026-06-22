import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon: string;
  bannerColor: string;
  bannerImage?: string;
  isActive: number;
  displayOrder: number;
}

export function AdminCategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    icon: 'Video',
    bannerColor: 'from-blue-500 to-purple-500',
  });

  // Fetch all categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        // In production, this would call: const result = await trpc.categoryAdmin.getAllAdmin.useQuery();
        // For now, we'll use mock data
        const mockCategories: Category[] = [
          {
            id: 1,
            name: 'Featured',
            slug: 'featured',
            description: 'Featured and trending content',
            icon: 'Star',
            bannerColor: 'from-yellow-500 to-orange-500',
            isActive: 1,
            displayOrder: 0,
          },
          {
            id: 2,
            name: 'Live Streams',
            slug: 'live-streams',
            description: 'Live streaming content',
            icon: 'Radio',
            bannerColor: 'from-red-500 to-pink-500',
            isActive: 1,
            displayOrder: 1,
          },
          {
            id: 3,
            name: 'Performances',
            slug: 'performances',
            description: 'Creator performances and shows',
            icon: 'Music',
            bannerColor: 'from-purple-500 to-pink-500',
            isActive: 1,
            displayOrder: 2,
          },
        ];
        setCategories(mockCategories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!formData.name || !formData.slug) {
      alert('Name and slug are required');
      return;
    }

    try {
      // In production: await trpc.categoryAdmin.create.useMutation(formData);
      const newCategory: Category = {
        id: Math.max(...categories.map((c) => c.id), 0) + 1,
        ...formData,
        isActive: 1,
        displayOrder: categories.length,
      };

      setCategories([...categories, newCategory]);
      setFormData({
        name: '',
        slug: '',
        description: '',
        icon: 'Video',
        bannerColor: 'from-blue-500 to-purple-500',
      });
      alert('Category created successfully');
    } catch (error) {
      console.error('Failed to create category:', error);
      alert('Failed to create category');
    }
  };

  const handleUpdateCategory = async (id: number) => {
    try {
      // In production: await trpc.categoryAdmin.update.useMutation({ id, ...formData });
      setCategories(
        categories.map((cat) =>
          cat.id === id ? { ...cat, ...formData } : cat
        )
      );
      setEditingId(null);
      setFormData({
        name: '',
        slug: '',
        description: '',
        icon: 'Video',
        bannerColor: 'from-blue-500 to-purple-500',
      });
      alert('Category updated successfully');
    } catch (error) {
      console.error('Failed to update category:', error);
      alert('Failed to update category');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      // In production: await trpc.categoryAdmin.delete.useMutation({ id });
      setCategories(categories.filter((cat) => cat.id !== id));
      alert('Category deleted successfully');
    } catch (error) {
      console.error('Failed to delete category:', error);
      alert('Failed to delete category');
    }
  };

  const handleToggleActive = async (id: number, isActive: number) => {
    try {
      // In production: await trpc.categoryAdmin.toggleActive.useMutation({ id, isActive: isActive === 1 ? 0 : 1 });
      setCategories(
        categories.map((cat) =>
          cat.id === id ? { ...cat, isActive: isActive === 1 ? 0 : 1 } : cat
        )
      );
    } catch (error) {
      console.error('Failed to toggle category:', error);
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="text-center">Loading categories...</div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Category Management</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Category Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
                <Input
                  placeholder="Slug (URL-friendly)"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                />
                <Input
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
                <Input
                  placeholder="Icon Name"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData({ ...formData, icon: e.target.value })
                  }
                />
                <Input
                  placeholder="Banner Color (Tailwind classes)"
                  value={formData.bannerColor}
                  onChange={(e) =>
                    setFormData({ ...formData, bannerColor: e.target.value })
                  }
                />
                <Button onClick={handleAddCategory} className="w-full">
                  Create Category
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {categories.map((category) => (
            <Card key={category.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">{category.name}</h3>
                    <Badge variant={category.isActive === 1 ? 'default' : 'outline'}>
                      {category.isActive === 1 ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                  <div className="mt-2 text-xs text-muted-foreground">
                    Slug: <code>{category.slug}</code> | Order: {category.displayOrder}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleToggleActive(category.id, category.isActive)
                    }
                  >
                    {category.isActive === 1 ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </Button>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingId(category.id);
                          setFormData({
                            name: category.name,
                            slug: category.slug,
                            description: category.description || '',
                            icon: category.icon,
                            bannerColor: category.bannerColor,
                          });
                        }}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Category</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input
                          placeholder="Category Name"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                        />
                        <Input
                          placeholder="Slug"
                          value={formData.slug}
                          onChange={(e) =>
                            setFormData({ ...formData, slug: e.target.value })
                          }
                        />
                        <Input
                          placeholder="Description"
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              description: e.target.value,
                            })
                          }
                        />
                        <Button
                          onClick={() => handleUpdateCategory(category.id)}
                          className="w-full"
                        >
                          Update Category
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteCategory(category.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Card>
  );
}
