import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";

export default function CueForm({ sceneId, puppets, cues }) {
  const [formData, setFormData] = React.useState({
    time: 0,
    character: '',
    category: '',
    subcategory: '',
    trigger_id: ''
  });
  const [availableCategories, setAvailableCategories] = React.useState([]);
  const [availableSubcategories, setAvailableSubcategories] = React.useState([]);
  const [availableTriggers, setAvailableTriggers] = React.useState([]);
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Cue.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cues', sceneId] });
      setFormData({ time: 0, character: '', category: '', subcategory: '', trigger_id: '' });
    },
  });

  const getManifestForCharacter = (puppetId) => {
    const puppet = puppets.find(p => p.puppet_id === puppetId);
    return puppet?.manifest_json?.puppets?.[0]?.triggers || [];
  };

  const handleCharacterChange = (puppetId) => {
    setFormData({ ...formData, character: puppetId, category: '', subcategory: '', trigger_id: '' });
    const triggers = getManifestForCharacter(puppetId);
    const categories = [...new Set(triggers.map(t => t.category))];
    setAvailableCategories(categories);
    setAvailableSubcategories([]);
    setAvailableTriggers([]);
  };

  const handleCategoryChange = (category) => {
    setFormData({ ...formData, category, subcategory: '', trigger_id: '' });
    const triggers = getManifestForCharacter(formData.character);
    const subcategories = [...new Set(
      triggers.filter(t => t.category === category).map(t => t.subcategory)
    )];
    setAvailableSubcategories(subcategories);
    setAvailableTriggers([]);
  };

  const handleSubcategoryChange = (subcategory) => {
    setFormData({ ...formData, subcategory, trigger_id: '' });
    const triggers = getManifestForCharacter(formData.character);
    const filtered = triggers.filter(
      t => t.category === formData.category && t.subcategory === subcategory
    );
    setAvailableTriggers(filtered);
  };

  const handleTriggerChange = (triggerId) => {
    const trigger = availableTriggers.find(t => t.trigger_id === triggerId);
    setFormData({ ...formData, trigger_id: triggerId });
  };

  const handleSubmit = () => {
    const trigger = availableTriggers.find(t => t.trigger_id === formData.trigger_id);
    const puppet = puppets.find(p => p.puppet_id === formData.character);
    const allTriggers = puppet?.manifest_json?.puppets?.[0]?.triggers || [];
    const validTrigger = allTriggers.find(t => t.trigger_id === formData.trigger_id);

    createMutation.mutate({
      scene_id: sceneId,
      time: parseFloat(formData.time),
      character: formData.character,
      category: formData.category,
      subcategory: formData.subcategory,
      trigger_id: formData.trigger_id,
      label: trigger?.label || '',
      type: trigger?.type || 'ACTION',
      duration_ms: trigger?.duration_ms,
      intensity: trigger?.intensity,
      position_json: trigger?.position,
      status: validTrigger ? 'OK' : 'NEEDS_REMAP'
    });
  };

  const isValid = formData.time >= 0 && formData.character && formData.category && 
                  formData.subcategory && formData.trigger_id;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Add Cue</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="time">Time (seconds)</Label>
          <Input
            id="time"
            type="number"
            step="0.01"
            value={formData.time}
            onChange={(e) => setFormData({...formData, time: e.target.value})}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="character">Character</Label>
          <Select value={formData.character} onValueChange={handleCharacterChange}>
            <SelectTrigger id="character">
              <SelectValue placeholder="Select puppet" />
            </SelectTrigger>
            <SelectContent>
              {puppets.map(puppet => (
                <SelectItem key={puppet.id} value={puppet.puppet_id}>
                  {puppet.display_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select 
            value={formData.category} 
            onValueChange={handleCategoryChange}
            disabled={!formData.character}
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {availableCategories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subcategory">Subcategory</Label>
          <Select 
            value={formData.subcategory} 
            onValueChange={handleSubcategoryChange}
            disabled={!formData.category}
          >
            <SelectTrigger id="subcategory">
              <SelectValue placeholder="Select subcategory" />
            </SelectTrigger>
            <SelectContent>
              {availableSubcategories.map(sub => (
                <SelectItem key={sub} value={sub}>{sub}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="trigger">Trigger</Label>
          <Select 
            value={formData.trigger_id} 
            onValueChange={handleTriggerChange}
            disabled={!formData.subcategory}
          >
            <SelectTrigger id="trigger">
              <SelectValue placeholder="Select trigger" />
            </SelectTrigger>
            <SelectContent>
              {availableTriggers.map(trigger => (
                <SelectItem key={trigger.trigger_id} value={trigger.trigger_id}>
                  {trigger.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSubmit} disabled={!isValid} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Add Cue
        </Button>
      </CardContent>
    </Card>
  );
}