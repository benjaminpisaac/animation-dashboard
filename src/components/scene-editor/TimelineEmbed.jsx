import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play } from "lucide-react";

export default function TimelineEmbed({ sceneId, audioUrl, cues }) {
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    // Message bus for custom code integration
    window.timelineMessageBus = {
      loadScene: (sceneId, audioUrl, cuesArray) => {
        console.log('Timeline: loadScene called', { sceneId, audioUrl, cuesArray });
        // Custom implementation hook
      },
      addMarker: (cueObject) => {
        console.log('Timeline: addMarker called', cueObject);
        // Custom implementation hook
      },
      replaceAllMarkers: (cuesArray) => {
        console.log('Timeline: replaceAllMarkers called', cuesArray);
        // Custom implementation hook
      },
      requestExport: () => {
        console.log('Timeline: requestExport called');
        return { cues: [], overlay: null };
        // Custom implementation hook
      },
      requestSeek: (timeInSeconds) => {
        console.log('Timeline: requestSeek called', timeInSeconds);
        // Custom implementation hook
      }
    };

    // Auto-load scene data when available
    if (sceneId && cues) {
      window.timelineMessageBus.loadScene(sceneId, audioUrl, cues);
    }

    return () => {
      delete window.timelineMessageBus;
    };
  }, [sceneId, audioUrl, cues]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Play className="w-5 h-5 text-purple-500" />
          Timeline Player (Custom Code Slot)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div 
          id="timelineEmbed" 
          ref={containerRef}
          className="bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 p-12 min-h-[600px] flex items-center justify-center"
        >
          <div className="text-center space-y-4">
            <div className="text-4xl">🎬</div>
            <div className="text-gray-600 max-w-md">
              <p className="font-semibold mb-2">Timeline player loads here</p>
              <p className="text-sm">
                Custom code can hook into <code className="bg-gray-200 px-1 rounded">window.timelineMessageBus</code> to:
              </p>
              <ul className="text-xs text-left mt-2 space-y-1">
                <li>• Listen for <code>loadScene(sceneId, audioUrl, cuesArray)</code></li>
                <li>• Render markers via <code>addMarker(cueObject)</code></li>
                <li>• Replace all via <code>replaceAllMarkers(cuesArray)</code></li>
                <li>• Export via <code>requestExport()</code></li>
                <li>• Seek via <code>requestSeek(timeInSeconds)</code></li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}