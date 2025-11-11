import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";

export default function UploadManifestDialog({ open, onClose, puppet }) {
  const [uploading, setUploading] = React.useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Puppet.update(puppet.id, data),
    onSuccess: async () => {
      // Revalidate all cues to check for NEEDS_REMAP
      const cues = await base44.entities.Cue.list();
      for (const cue of cues) {
        if (cue.character === puppet.puppet_id) {
          const triggers = puppet.manifest_json?.puppets?.[0]?.triggers || [];
          const validTrigger = triggers.find(t => t.trigger_id === cue.trigger_id);
          if (!validTrigger) {
            await base44.entities.Cue.update(cue.id, { status: 'NEEDS_REMAP' });
          }
        }
      }
      queryClient.invalidateQueries({ queryKey: ['puppets'] });
      queryClient.invalidateQueries({ queryKey: ['cues'] });
      onClose();
    },
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const text = await file.text();
    const manifest = JSON.parse(text);

    await updateMutation.mutateAsync({
      manifest_json: manifest,
      updated_at: new Date().toISOString()
    });
    setUploading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Trigger Manifest</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Upload a JSON or CSV manifest file for <strong>{puppet?.display_name}</strong>.
            This will update the trigger definitions and re-validate all cues.
          </p>
          <div className="space-y-2">
            <Label htmlFor="manifest-file">Select File</Label>
            <input
              type="file"
              id="manifest-file"
              accept=".json,.csv"
              onChange={handleFileUpload}
              disabled={uploading}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-purple-50 file:text-purple-700
                hover:file:bg-purple-100"
            />
          </div>
          {uploading && (
            <div className="text-sm text-blue-600">Uploading and validating...</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}