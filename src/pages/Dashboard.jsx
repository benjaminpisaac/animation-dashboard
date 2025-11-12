import React, { useRef, useState, useEffect } from "react";

// TEMP: built-in manifest so dropdowns work immediately
const sampleManifest = {
  puppets: [
    {
      puppet_id: "NARRATOR_v1",
      display_name: "Narrator",
      triggers: [
        { trigger_id: "expr_brows_angry", label: "Brows: Angry", category: "Facial Expression", subcategory: "Brows", type: "EXPRESSION" },
        { trigger_id: "expr_smile_soft",  label: "Smile (Soft)",  category: "Facial Expression", subcategory: "Mouth", type: "EXPRESSION" },
        { trigger_id: "pos_screen_left",  label: "Screen: Left",  category: "Position", subcategory: "Screen Position", type: "STATE" },
        { trigger_id: "pos_facing_right", label: "Facing: Right", category: "Position", subcategory: "Facing (Head)", type: "STATE" },
        { trigger_id: "gest_point_right", label: "Point (Right)", category: "Gestures", subcategory: "Hands", type: "ACTION", duration_ms: 600 },
        { trigger_id: "gest_wave_short",  label: "Wave (Short)",  category: "Gestures", subcategory: "Hands", type: "ACTION", duration_ms: 800 },
        { trigger_id: "move_nod_yes",     label: "Nod (Yes)",     category: "Movement", subcategory: "Head", type: "ACTION", duration_ms: 500 },
        { trigger_id: "move_lean_left",   label: "Lean Left",     category: "Movement", subcategory: "Torso/Lean", type: "ACTION", duration_ms: 450 }
      ]
    }
  ]
};

console.log("Loaded manifest:", sampleManifest);

export default function Dashboard() {
  // ===== Audio / timeline =====
  const [fileName, setFileName] = useState("No file loaded");
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const playheadRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const id = setInterval(() => {
      if (audio.duration && timelineRef.current && playheadRef.current) {
        const pct = audio.currentTime / audio.duration;
        playheadRef.current.style.transform =
          `translateX(${pct * timelineRef.current.clientWidth}px)`;
      }
    }, 50);
    return () => clearInterval(id);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setFileName(file.name);
  };

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play(); setIsPlaying(true);
    } else {
      audio.pause(); setIsPlaying(false);
    }
  };

  // ===== Manifest + Cue state =====
  const [manifest, setManifest] = useState(sampleManifest);

  const [characters, setCharacters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [triggers, setTriggers] = useState([]);

  const [selCharacter, setSelCharacter] = useState('');
  const [selCategory, setSelCategory] = useState('');
  const [selSubcategory, setSelSubcategory] = useState('');
  const [selTriggerId, setSelTriggerId] = useState('');
  const [timeSec, setTimeSec] = useState('');
  const [cues, setCues] = useState([]);

  // ---- Seed characters whenever manifest changes ----
  useEffect(() => {
    if (!manifest?.puppets?.length) {
      setCharacters([]);
      setSelCharacter('');
      return;
    }
    const chars = manifest.puppets.map(p => ({
      id: p.puppet_id,
      name: p.display_name || p.puppet_id
    }));
    setCharacters(chars);
    // Default to first character
    setSelCharacter(chars[0]?.id || '');
  }, [manifest]);

  // ---- When character changes, compute categories & reset below it ----
  useEffect(() => {
    if (!selCharacter) {
      setCategories([]); setSelCategory('');
      setSubcategories([]); setSelSubcategory('');
      setTriggers([]); setSelTriggerId('');
      return;
    }
    const puppet = manifest.puppets.find(p => p.puppet_id === selCharacter);
    const uniqueCats = [...new Set((puppet?.triggers || []).map(t => t.category))].sort();
    setCategories(uniqueCats);
    setSelCategory('');           // reset
    setSubcategories([]); setSelSubcategory('');
    setTriggers([]); setSelTriggerId('');
  }, [selCharacter, manifest]);

  // ---- When category changes, compute subcategories & reset trigger ----
  useEffect(() => {
    if (!selCharacter || !selCategory) {
      setSubcategories([]); setSelSubcategory('');
      setTriggers([]); setSelTriggerId('');
      return;
    }
    const puppet = manifest.puppets.find(p => p.puppet_id === selCharacter);
    const subs = [...new Set((puppet?.triggers || [])
      .filter(t => t.category === selCategory)
      .map(t => t.subcategory || 'General'))].sort();
    setSubcategories(subs);
    setSelSubcategory('');
    setTriggers([]); setSelTriggerId('');
  }, [selCategory, selCharacter, manifest]);

  // ---- When subcategory changes, compute triggers ----
  useEffect(() => {
    if (!selCharacter || !selCategory || !selSubcategory) {
      setTriggers([]); setSelTriggerId('');
      return;
    }
    const puppet = manifest.puppets.find(p => p.puppet_id === selCharacter);
    const list = (puppet?.triggers || [])
      .filter(t =>
        t.category === selCategory &&
        (t.subcategory || 'General') === selSubcategory
      );
    setTriggers(list);
    setSelTriggerId('');
  }, [selSubcategory, selCategory, selCharacter, manifest]);

  // ---- Optional: persist manifest to localStorage ----
  useEffect(() => {
    try {
      localStorage.setItem('triggerManifest', JSON.stringify(manifest));
    } catch {}
  }, [manifest]);

  const canAddCue = Boolean(
    timeSec && selCharacter && selCategory && selSubcategory && selTriggerId
  );

  const handleAddCue = () => {
    const puppet = manifest.puppets.find(p => p.puppet_id === selCharacter);
    const trig = (puppet?.triggers || []).find(t => t.trigger_id === selTriggerId);
    if (!trig) return;

    const cue = {
      scene_id: 'SC_001',
      time: parseFloat(timeSec),
      character: selCharacter,
      category: selCategory,
      subcategory: selSubcategory,
      type: trig.type || 'ACTION',
      label: trig.label,
      trigger_id: trig.trigger_id,
      duration_ms: trig.duration_ms || 0,
      intensity: trig.intensity || null
    };

    setCues(prev => [...prev, cue]);
    setSelTriggerId('');
  };

  // ---- Import/Export manifest ----
  const handleImportManifest = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      if (!Array.isArray(json?.puppets)) throw new Error('Invalid manifest: missing puppets[]');

      setManifest(json);

      // reset cascades
      const chars = json.puppets.map(p => ({ id: p.puppet_id, name: p.display_name || p.puppet_id }));
      setCharacters(chars);
      setSelCharacter(chars[0]?.id || '');
      setCategories([]); setSubcategories([]); setTriggers([]);
      setSelCategory(''); setSelSubcategory(''); setSelTriggerId('');
    } catch (err) {
      alert('Could not import manifest: ' + err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleExportManifest = () => {
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trigger-manifest.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <h1>🎵 Animation Dashboard</h1>
      <p>Start by uploading the audio for your character.</p>

      <section className="my-4 flex gap-2 items-center">
        <label htmlFor="audioFile">Choose an audio file:</label>
        <input id="audioFile" type="file" accept="audio/*" onChange={handleFileChange}/>
        <button onClick={handlePlayPause} disabled={!audioUrl}>
          {isPlaying ? "⏸️ Pause" : "▶️ Play"}
        </button>
        <span className="text-sm text-slate-600">{fileName}</span>
      </section>

      <section className="my-6" id="cueForm">
        <div className="flex items-center justify-between my-4">
          <h2 className="font-bold text-lg">Add Cue</h2>

          <div className="flex items-center gap-2">
            <input
              id="manifestFile"
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportManifest}
            />
            <button
              className="border rounded px-3 py-1 bg-gray-100"
              onClick={() => document.getElementById('manifestFile').click()}
            >
              Import Manifest JSON
            </button>

            <button
              className="border rounded px-3 py-1"
              onClick={handleExportManifest}
              title="Download current manifest as JSON"
            >
              Export Manifest
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-3">
          <label className="text-sm">
            Time (s)
            <input
              type="number"
              step="0.01"
              min="0"
              value={timeSec}
              onChange={e => setTimeSec(e.target.value)}
              className="border rounded w-full px-2 py-1"
            />
          </label>

          <label className="text-sm">
            Character
            <select
              value={selCharacter}
              onChange={e => setSelCharacter(e.target.value)}
              className="border rounded w-full px-2 py-1"
            >
              {characters.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="text-sm">
            Category
            <select
              value={selCategory}
              onChange={e => setSelCategory(e.target.value)}
              className="border rounded w-full px-2 py-1"
            >
              <option value="">Select…</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label className="text-sm">
            Subcategory
            <select
              value={selSubcategory}
              onChange={e => setSelSubcategory(e.target.value)}
              disabled={!categories.length || !selCategory}
              className="border rounded w-full px-2 py-1 disabled:bg-gray-100"
            >
              <option value="">Select…</option>
              {subcategories.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <label className="text-sm">
            Trigger
            <select
              value={selTriggerId}
              onChange={e => setSelTriggerId(e.target.value)}
              disabled={!subcategories.length || !selSubcategory}
              className="border rounded w-full px-2 py-1 disabled:bg-gray-100"
            >
              <option value="">Select…</option>
              {triggers.map(t => <option key={t.trigger_id} value={t.trigger_id}>{t.label}</option>)}
            </select>
          </label>
        </div>

        <button
          id="addCueBtn"
          onClick={handleAddCue}
          disabled={!canAddCue}
          className="border rounded px-3 py-1 bg-gray-100 disabled:opacity-50"
        >
          Add Cue
        </button>
      </section>

      {/* Feedback list */}
      {cues.length > 0 && (
        <section className="my-4">
          <h3 className="font-semibold mb-2">Cues</h3>
          <ul className="text-sm list-disc pl-5">
            {cues
              .slice()
              .sort((a,b)=>a.time-b.time)
              .map((c, i) => (
                <li key={i}>
                  t={c.time.toFixed(2)}s • {c.character} • {c.category} / {c.subcategory} → {c.label}
                </li>
              ))}
          </ul>
        </section>
      )}

      <div id="timeline" ref={timelineRef} className="relative h-24 border rounded bg-gray-50">
        <div id="playhead" ref={playheadRef} className="absolute top-0 left-0 h-full w-[2px] bg-gray-800"/>
      </div>

      {audioUrl && <audio ref={audioRef} src={audioUrl} />}
    </main>
  );
}
