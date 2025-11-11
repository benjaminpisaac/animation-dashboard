import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Download } from "lucide-react";

export default function ImportExport({ sceneId, scene }) {
  const queryClient = useQueryClient();

  const { data: cues = [] } = useQuery({
    queryKey: ['cues', sceneId],
    queryFn: () => base44.entities.Cue.filter({ scene_id: sceneId }, 'time'),
  });

  const { data: project } = useQuery({
    queryKey: ['project', scene?.project_id],
    queryFn: async () => {
      const projects = await base44.entities.Project.filter({ project_id: scene?.project_id });
      return projects[0];
    },
    enabled: !!scene?.project_id,
  });

  const deleteCuesMutation = useMutation({
    mutationFn: async () => {
      for (const cue of cues) {
        await base44.entities.Cue.delete(cue.id);
      }
    },
  });

  const createCuesMutation = useMutation({
    mutationFn: (newCues) => base44.entities.Cue.bulkCreate(newCues),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cues', sceneId] });
    },
  });

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const data = JSON.parse(text);

    await deleteCuesMutation.mutateAsync();
    await createCuesMutation.mutateAsync(data.cues);
  };

  const handleExportCues = () => {
    const exportData = {
      scene_id: sceneId,
      fps: project?.fps || 30,
      sample_rate: project?.sample_rate || 48000,
      audio_file: scene?.audio_url?.split('/').pop() || 'audio.wav',
      cues: cues.sort((a, b) => a.time - b.time)
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sceneId}_cues.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Import / Export</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
            id="import-cues"
          />
          <label htmlFor="import-cues">
            <Button variant="outline" className="w-full" asChild>
              <span>
                <Upload className="w-4 h-4 mr-2" />
                Import cues.json
              </span>
            </Button>
          </label>
        </div>
        <Button variant="outline" className="w-full" onClick={handleExportCues}>
          <Download className="w-4 h-4 mr-2" />
          Export cues.json
        </Button>
      </CardContent>
    </Card>
  );
}