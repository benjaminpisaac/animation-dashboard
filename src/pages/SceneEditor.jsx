import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import SceneMeta from "../components/scene-editor/SceneMeta";
import CueForm from "../components/scene-editor/CueForm";
import CuesTable from "../components/scene-editor/CuesTable";
import ImportExport from "../components/scene-editor/ImportExport";
import TimelineEmbed from "../components/scene-editor/TimelineEmbed";
import ReservedFeatures from "../components/scene-editor/ReservedFeatures";

export default function SceneEditor() {
  const urlParams = new URLSearchParams(window.location.search);
  const sceneId = urlParams.get('scene_id');
  const queryClient = useQueryClient();

  const { data: scene } = useQuery({
    queryKey: ['scene', sceneId],
    queryFn: async () => {
      const scenes = await base44.entities.Scene.filter({ scene_id: sceneId });
      return scenes[0];
    },
    enabled: !!sceneId,
  });

  const { data: cues = [] } = useQuery({
    queryKey: ['cues', sceneId],
    queryFn: () => base44.entities.Cue.filter({ scene_id: sceneId }, 'time'),
    enabled: !!sceneId,
  });

  const { data: puppets = [] } = useQuery({
    queryKey: ['puppets'],
    queryFn: () => base44.entities.Puppet.list('-updated_at'),
  });

  const lastManifestSync = puppets[0]?.updated_at 
    ? format(new Date(puppets[0].updated_at), 'PPp')
    : 'Never';

  if (!sceneId) {
    return (
      <div className="p-6">
        <div className="text-center text-red-500">Invalid scene ID</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-[1800px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl(`ProjectScenes?project_id=${scene?.project_id}`)}>
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{scene?.name || 'Scene Editor'}</h1>
              <p className="text-sm text-gray-500 mt-1">Scene ID: {sceneId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>Puppet manifest synced • {lastManifestSync}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Rail: Forms */}
          <div className="lg:col-span-1 space-y-6">
            <SceneMeta scene={scene} sceneId={sceneId} />
            <CueForm sceneId={sceneId} puppets={puppets} cues={cues} />
            <CuesTable cues={cues} sceneId={sceneId} puppets={puppets} />
            <ImportExport sceneId={sceneId} scene={scene} />
            <ReservedFeatures sceneId={sceneId} />
          </div>

          {/* Right Panel: Custom Code Slot */}
          <div className="lg:col-span-2">
            <TimelineEmbed sceneId={sceneId} audioUrl={scene?.audio_url} cues={cues} />
          </div>
        </div>
      </div>
    </div>
  );
}