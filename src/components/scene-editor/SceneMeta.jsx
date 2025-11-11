import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Save } from "lucide-react";

export default function SceneMeta({ scene, sceneId }) {
  const [formData, setFormData] = React.useState({
    name: scene?.name || '',
    order: scene?.order || 1,
    background_id: scene?.background_id || ''
  });
  const [uploading, setUploading] = React.useState(false);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (scene) {
      setFormData({
        name: scene.name,
        order: scene.order,
        background_id: scene.background_id || ''
      });
    }
  }, [scene]);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Scene.update(scene.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scene', sceneId] });
    },
  });

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await updateMutation.mutateAsync({ audio_url: file_url });
    setUploading(false);
  };

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Scene Meta</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="order">Order</Label>
          <Input
            id="order"
            type="number"
            value={formData.order}
            onChange={(e) => setFormData({...formData, order: parseInt(e.target.value)})}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="background_id">Background ID</Label>
          <Input
            id="background_id"
            value={formData.background_id}
            onChange={(e) => setFormData({...formData, background_id: e.target.value})}
            placeholder="Optional"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="audio">Audio File</Label>
          <div className="flex gap-2">
            <Input
              id="audio"
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              disabled={uploading}
            />
          </div>
          {scene?.audio_url && (
            <p className="text-sm text-green-600">✓ Audio uploaded</p>
          )}
        </div>
        <Button onClick={handleSave} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          Save
        </Button>
      </CardContent>
    </Card>
  );
}