import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Plus, Edit2, Trash2, GripVertical } from "lucide-react";
import { trpc } from "@/lib/trpc";

export function CategoryManager() {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "Music",
    bannerColor: "from-pink-500 to-rose-500",
    displayOrder: 0,
  });

  const { data: categories } = trpc.categories.getAll.useQuery();
  const createMutation = trpc.categories.create.useMutation();
  const updateMutation = trpc.categories.update.useMutation();
  const deleteMutation = trpc.categories.delete.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
      } else {
        await createMutation.mutateAsync(formData);
      }
      
      setFormData({
        name: "",
        slug: "",
        description: "",
        icon: "Music",
        bannerColor: "from-pink-500 to-rose-500",
        displayOrder: 0,
      });
      setIsAddingNew(false);
      setEditingId(null);
    } catch (error) {
      console.error("Error saving category:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const handleEdit = (category: any) => {
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      icon: category.icon,
      bannerColor: category.bannerColor,
      displayOrder: category.displayOrder,
    });
    setEditingId(category.id);
    setIsAddingNew(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Categories</h2>
        <Button
          onClick={() => {
            setIsAddingNew(!isAddingNew);
            setEditingId(null);
            setFormData({
              name: "",
              slug: "",
              description: "",
              icon: "Music",
              bannerColor: "from-pink-500 to-rose-500",
              displayOrder: 0,
            });
          }}
          className="bg-primary text-black hover:bg-primary/90"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      {isAddingNew && (
        <Card className="bg-secondary/50 border-primary/20 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Music"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Slug</label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g., music"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Category description"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Icon</label>
                <Input
                  value={formData.icon}
                  onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="e.g., Music"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Banner Color</label>
                <Input
                  value={formData.bannerColor}
                  onChange={(e) => setFormData({ ...formData, bannerColor: e.target.value })}
                  placeholder="e.g., from-pink-500 to-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground">Display Order</label>
              <Input
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="bg-primary text-black hover:bg-primary/90">
                {editingId ? "Update" : "Create"} Category
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-2">
        {categories?.map((category: any) => (
          <Card
            key={category.id}
            className="bg-secondary/50 border-primary/20 p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-4 flex-1">
              <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
              <div>
                <h3 className="font-semibold text-foreground">{category.name}</h3>
                <p className="text-sm text-muted-foreground">{category.slug}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEdit(category)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDelete(category.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
