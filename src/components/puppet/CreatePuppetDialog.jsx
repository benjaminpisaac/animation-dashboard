import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CreatePuppetDialog({ open, onClose }) {
  const [formData, setFormData] = React.useState({
    puppet_id: '',
    display_name: ''
  });
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Puppet.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['puppets'] });
      onClose();
      setFormData({ puppet_id: '', display_name: '' });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      manifest_json: {
        manifest_version: "1.1.0",
        project_id: "",
        exported_from: "Manual",
        exported_at: new Date().toISOString(),
        puppets: [{
          puppet_id: formData.puppet_id,
          display_name: formData.display_name,
          triggers: []
        }],
        cameras: [],
        backgrounds: []
      },
      updated_at: new Date().toISOString()
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Puppet</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="puppet_id">Puppet ID</Label>
            <Input
              id="puppet_id"
              value={formData.puppet_id}
              onChange={(e) => setFormData({...formData, puppet_id: e.target.value})}
              placeholder="e.g., NARRATOR_v1"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="display_name">Display Name</Label>
            <Input
              id="display_name"
              value={formData.display_name}
              onChange={(e) => setFormData({...formData, display_name: e.target.value})}
              placeholder="Narrator Character"
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
              Create Puppet
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}