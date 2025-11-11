import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, FolderOpen, AlertTriangle, Clock } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import CreateProjectDialog from "../components/home/CreateProjectDialog";

export default function Home() {
  const [showCreateDialog, setShowCreateDialog] = React.useState(false);
  const queryClient = useQueryClient();

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_date'),
  });

  const { data: scenes = [] } = useQuery({
    queryKey: ['scenes'],
    queryFn: () => base44.entities.Scene.list(),
  });

  const { data: cues = [] } = useQuery({
    queryKey: ['cues'],
    queryFn: () => base44.entities.Cue.list(),
  });

  const { data: puppets = [] } = useQuery({
    queryKey: ['puppets'],
    queryFn: () => base44.entities.Puppet.list('-updated_at'),
  });

  const scenesNeedingRemap = cues.filter(c => c.status === 'NEEDS_REMAP').length;
  const lastManifestSync = puppets[0]?.updated_at 
    ? format(new Date(puppets[0].updated_at), 'PPp')
    : 'Never';

  const getSceneCount = (projectId) => {
    return scenes.filter(s => s.project_id === projectId).length;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your animation projects and scenes</p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-purple-500" />
                <CardTitle className="text-sm font-medium text-gray-500">Total Projects</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{projects.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <CardTitle className="text-sm font-medium text-gray-500">Scenes Needing Remap</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{scenesNeedingRemap}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <CardTitle className="text-sm font-medium text-gray-500">Last Manifest Sync</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">{lastManifestSync}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>FPS</TableHead>
                  <TableHead>Sample Rate</TableHead>
                  <TableHead>Scene Count</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">{project.name}</TableCell>
                    <TableCell>{project.fps}</TableCell>
                    <TableCell>{project.sample_rate}</TableCell>
                    <TableCell>{getSceneCount(project.project_id)}</TableCell>
                    <TableCell>
                      <Link to={createPageUrl(`ProjectScenes?project_id=${project.project_id}`)}>
                        <Button variant="outline" size="sm">
                          View Scenes
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
                {projects.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                      No projects yet. Create your first project to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <CreateProjectDialog 
          open={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
        />
      </div>
    </div>
  );
}