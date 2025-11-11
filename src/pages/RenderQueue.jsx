import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Plus, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

export default function RenderQueue() {
  const [selectedProjectId, setSelectedProjectId] = React.useState('');
  const [selectedScenes, setSelectedScenes] = React.useState([]);
  const [outputPreset, setOutputPreset] = React.useState('H264_1080p');
  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
  });

  const { data: scenes = [] } = useQuery({
    queryKey: ['scenes', selectedProjectId],
    queryFn: () => base44.entities.Scene.filter({ project_id: selectedProjectId }, 'order'),
    enabled: !!selectedProjectId,
  });

  const { data: allCues = [] } = useQuery({
    queryKey: ['cues'],
    queryFn: () => base44.entities.Cue.list(),
  });

  const createRenderJobMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.RenderJob.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['renderJobs'] });
    },
  });

  const handleSceneToggle = (sceneId) => {
    setSelectedScenes(prev => 
      prev.includes(sceneId) 
        ? prev.filter(id => id !== sceneId)
        : [...prev, sceneId]
    );
  };

  const generateRenderPlan = async () => {
    const project = projects.find(p => p.project_id === selectedProjectId);
    const scenesData = selectedScenes.map(sceneId => {
      const scene = scenes.find(s => s.scene_id === sceneId);
      const sceneCues = allCues.filter(c => c.scene_id === sceneId);
      
      return {
        scene_id: sceneId,
        audio_file: scene?.audio_url?.split('/').pop() || `${sceneId}.wav`,
        cues_file: `${sceneId}_cues.json`,
        out_name: `${selectedProjectId}_${sceneId}.mp4`
      };
    });

    const renderPlan = {
      project_id: selectedProjectId,
      output_preset: outputPreset,
      scenes: scenesData
    };

    // Save RenderJob
    await createRenderJobMutation.mutateAsync({
      project_id: selectedProjectId,
      scenes_json: scenesData,
      output_preset: outputPreset
    });

    // Download JSON
    const blob = new Blob([JSON.stringify(renderPlan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `render-plan_${selectedProjectId}_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Render Queue</h1>
          <p className="text-gray-500 mt-1">Generate render plans for your projects</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create Render Plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="project">Select Project</Label>
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger id="project">
                  <SelectValue placeholder="Choose a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.project_id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProjectId && (
              <>
                <div className="space-y-2">
                  <Label>Select Scenes (sortable order)</Label>
                  <div className="border rounded-lg p-4 space-y-2 max-h-64 overflow-y-auto">
                    {scenes.map(scene => (
                      <div key={scene.id} className="flex items-center gap-2">
                        <Checkbox
                          id={scene.scene_id}
                          checked={selectedScenes.includes(scene.scene_id)}
                          onCheckedChange={() => handleSceneToggle(scene.scene_id)}
                        />
                        <label htmlFor={scene.scene_id} className="text-sm cursor-pointer flex-1">
                          <span className="font-medium">{scene.name}</span>
                          <span className="text-gray-500 ml-2">({scene.scene_id})</span>
                        </label>
                      </div>
                    ))}
                    {scenes.length === 0 && (
                      <div className="text-center text-gray-500 py-4">
                        No scenes in this project
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="preset">Output Preset</Label>
                  <Input
                    id="preset"
                    value={outputPreset}
                    onChange={(e) => setOutputPreset(e.target.value)}
                    placeholder="e.g., H264_1080p"
                  />
                </div>

                <Button 
                  onClick={generateRenderPlan}
                  disabled={selectedScenes.length === 0}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Generate render-plan.json
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}