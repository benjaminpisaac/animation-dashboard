import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CreateSceneDialog({ open, onClose, projectId }) {
  const [formData, setFormData] = React.useState({
    scene_id: '',
    name: '',
    order: 1
  });
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Scene.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scenes'] });
      onClose();
      setFormData({ scene_id: '', name: '', order: 1 });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      project_id: projectId
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Scene</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="scene_id">Scene ID</Label>
            <Input
              id="scene_id"
              value={formData.scene_id}
              onChange={(e) => setFormData({...formData, scene_id: e.target.value})}
              placeholder="e.g., SC_001"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Scene Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Opening Scene"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="order">Order</Label>
            <Input
              id="order"
              type="number"
              value={formData.order}
              onChange={(e) => setFormData({...formData, order: parseInt(e.target.value)})}
              min="1"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
              Create Scene
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}