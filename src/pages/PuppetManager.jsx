import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Upload, Edit, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import UploadManifestDialog from "../components/puppet/UploadManifestDialog";
import CreatePuppetDialog from "../components/puppet/CreatePuppetDialog";

export default function PuppetManager() {
  const [showUploadDialog, setShowUploadDialog] = React.useState(false);
  const [showCreateDialog, setShowCreateDialog] = React.useState(false);
  const [selectedPuppet, setSelectedPuppet] = React.useState(null);
  const queryClient = useQueryClient();

  const { data: puppets = [] } = useQuery({
    queryKey: ['puppets'],
    queryFn: () => base44.entities.Puppet.list('-updated_at'),
  });

  const handleUploadClick = (puppet) => {
    setSelectedPuppet(puppet);
    setShowUploadDialog(true);
  };

  const getTriggerCount = (puppet) => {
    try {
      const triggers = puppet.manifest_json?.puppets?.[0]?.triggers || [];
      return triggers.length;
    } catch {
      return 0;
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Puppet Manager</h1>
            <p className="text-gray-500 mt-1">Manage puppets and trigger manifests</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Puppet
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Puppets</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Puppet ID</TableHead>
                  <TableHead>Display Name</TableHead>
                  <TableHead>Trigger Count</TableHead>
                  <TableHead>Last Sync</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {puppets.map((puppet) => (
                  <TableRow key={puppet.id}>
                    <TableCell className="font-mono text-sm">{puppet.puppet_id}</TableCell>
                    <TableCell className="font-medium">{puppet.display_name}</TableCell>
                    <TableCell>{getTriggerCount(puppet)}</TableCell>
                    <TableCell>
                      {puppet.updated_at 
                        ? format(new Date(puppet.updated_at), 'PPp')
                        : 'Never'
                      }
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleUploadClick(puppet)}
                      >
                        <Upload className="w-3 h-3 mr-1" />
                        Upload Manifest
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {puppets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                      No puppets yet. Create your first puppet to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <UploadManifestDialog 
          open={showUploadDialog}
          onClose={() => {
            setShowUploadDialog(false);
            setSelectedPuppet(null);
          }}
          puppet={selectedPuppet}
        />

        <CreatePuppetDialog 
          open={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
        />
      </div>
    </div>
  );
}