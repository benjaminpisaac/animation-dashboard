import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";

export default function CuesTable({ cues, sceneId, puppets }) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Cue.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cues', sceneId] });
    },
  });

  const getPuppetName = (puppetId) => {
    const puppet = puppets.find(p => p.puppet_id === puppetId);
    return puppet?.display_name || puppetId;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Cues ({cues.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-96 overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Character</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cues.map((cue) => (
                <TableRow key={cue.id}>
                  <TableCell className="font-mono text-sm">{cue.time.toFixed(2)}s</TableCell>
                  <TableCell className="text-sm">{getPuppetName(cue.character)}</TableCell>
                  <TableCell className="text-sm">{cue.label}</TableCell>
                  <TableCell>
                    <Badge variant={cue.status === 'OK' ? 'default' : 'destructive'}>
                      {cue.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(cue.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {cues.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-4">
                    No cues yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}