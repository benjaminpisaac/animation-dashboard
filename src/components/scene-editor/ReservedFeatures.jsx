import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Mic, Activity, Sparkles, RefreshCw, PlayCircle, Clapperboard, Lock } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function ReservedFeatures({ sceneId }) {
  return (
    <div className="space-y-6">
      {/* Audio Recording & Analysis */}
      <Card className="border-orange-200 bg-orange-50/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lock className="w-4 h-4 text-orange-500" />
            Audio Recording & Analysis
            <span className="text-xs font-normal text-orange-600">(LATER)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full" disabled>
                    <Mic className="w-4 h-4 mr-2" />
                    Record Audio
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Available after local bridge is linked</p>
                <p className="text-xs font-mono mt-1">POST /analysis/energy</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full" disabled>
                    <Activity className="w-4 h-4 mr-2" />
                    Analyze Emotion
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Available after local bridge is linked</p>
                <p className="text-xs font-mono mt-1">POST /transcript/import</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardContent>
      </Card>

      {/* AI Suggestions */}
      <Card className="border-blue-200 bg-blue-50/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lock className="w-4 h-4 text-blue-500" />
            AI Action Suggestions
            <span className="text-xs font-normal text-blue-600">(LATER)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea 
            placeholder="Paste script here..."
            disabled
            className="min-h-[80px]"
          />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full" disabled>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Suggest Cues
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Available after AI module is linked</p>
                <p className="text-xs font-mono mt-1">POST /ai/suggest</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardContent>
      </Card>

      {/* Bridge Controls */}
      <Card className="border-purple-200 bg-purple-50/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-500" />
            Bridge Controls
            <span className="text-xs font-normal text-purple-600">(LATER)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full" disabled>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Sync from Puppet/Project
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Available after local bridge is linked</p>
                <p className="text-xs font-mono mt-1">POST /manifest/sync</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full" disabled>
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Send to CA & Play
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Available after local bridge is linked</p>
                <p className="text-xs font-mono mt-1">POST /bridge/play</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button variant="outline" className="w-full" disabled>
                    <Clapperboard className="w-4 h-4 mr-2" />
                    Create AME Jobs
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Available after local bridge is linked</p>
                <p className="text-xs font-mono mt-1">POST /bridge/render-jobs</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardContent>
      </Card>
    </div>
  );
}