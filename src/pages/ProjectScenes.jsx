import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, ArrowLeft, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import CreateSceneDialog from "../components/scenes/CreateSceneDialog";

export default function ProjectScenes() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('project_id');
  
  const [showCreateDialog, setShowCreateDialog] = React.useState(false);

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const projects = await base44.entities.Project.filter({ project_id: projectId });
      return projects[0];
    },
    enabled: !!projectId,
  });

  const { data: scenes = [] } = useQuery({
    queryKey: ['scenes', projectId],
    queryFn: () => base44.entities.Scene.filter({ project_id: projectId }, 'order'),
    enabled: !!projectId,
  });

  if (!projectId) {
    return (
      <div className="p-6">
        <div className="text-center text-red-500">Invalid project ID</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to={createPageUrl("Home")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">{project?.name || 'Project'}</h1>
            <p className="text-gray-500 mt-1">Manage scenes for this project</p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            New Scene
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Scenes</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Scene ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Audio</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenes.map((scene) => (
                  <TableRow key={scene.id}>
                    <TableCell>{scene.order}</TableCell>
                    <TableCell className="font-mono text-sm">{scene.scene_id}</TableCell>
                    <TableCell className="font-medium">{scene.name}</TableCell>
                    <TableCell>
                      {scene.audio_url ? (
                        <span className="text-green-600 text-sm">✓ Uploaded</span>
                      ) : (
                        <span className="text-gray-400 text-sm">No audio</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Link to={createPageUrl(`SceneEditor?scene_id=${scene.scene_id}`)}>
                        <Button variant="outline" size="sm">
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
                {scenes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                      No scenes yet. Create your first scene to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <CreateSceneDialog 
          open={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
          projectId={projectId}
        />
      </div>
    </div>
  );
}