import React, { useState } from 'react';
import Head from 'next/head';
import { Sparkles, Code, Zap, ArrowRight, Loader } from 'lucide-react';
import { useSceneStore } from '@/lib/store';
import { MapCanvas } from '@/components/MapCanvas';
import { GenerateSceneResponse } from '@/lib/types';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    scene,
    isGenerating,
    showDSL,
    setScene,
    setIsGenerating,
    setShowDSL,
  } = useSceneStore();

  const examplePrompts = [
    'Show how an API request flows from client to server to database',
    'Explain how Stripe processes a payment',
    'Show a user onboarding journey from signup to active user',
  ];

  const generateScene = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data: GenerateSceneResponse = await response.json();

      if (response.ok && data.scene) {
        setScene(data.scene);
      } else {
        setError(data.error || 'Failed to generate scene. Please try again.');
      }
    } catch (err) {
      console.error('Generation error:', err);
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateDSL = () => {
    if (!scene) return '';

    let dsl = `scene "${scene.title}"\n  duration: ${scene.beats.length * 2}s\n\n`;

    scene.entities.forEach((e) => {
      dsl += `entity ${e.id}\n  label: "${e.label}"\n  emoji: ${e.emoji}\n  position: (${e.x}, ${e.y})\n\n`;
    });

    scene.arrows.forEach((a) => {
      dsl += `arrow ${a.from} -> ${a.to}\n  label: "${a.label}"\n\n`;
    });

    scene.beats.forEach((b, i) => {
      dsl += `beat ${i + 1}\n  show: ${b.show.join(', ')}\n  narration: "${b.narration}"\n\n`;
    });

    return dsl;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      generateScene();
    }
  };

  return (
    <>
      <Head>
        <title>Map - AI Explainer Video Generator</title>
        <meta
          name="description"
          content="Generate animated explainer videos from natural language descriptions"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-white">
        {/* Header */}
        <div className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-black rounded flex items-center justify-center text-white font-bold">
                M
              </div>
              <span className="text-xl font-semibold">Map</span>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium">
                BETA
              </span>
            </div>
            {scene && (
              <button
                onClick={() => setShowDSL(!showDSL)}
                className="px-4 py-2 text-sm font-medium border border-gray-200 rounded hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Code size={16} />
                {showDSL ? 'Hide DSL' : 'View DSL'}
              </button>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-8 py-12">
          {/* Prompt Input */}
          <div className="mb-12">
            <div className="max-w-4xl mx-auto">
              <label className="block text-sm font-medium mb-3">
                Describe your explainer
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Example: Show how an API request flows from client to server to database"
                className="w-full h-28 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-black resize-none text-base"
                disabled={isGenerating}
              />

              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex flex-wrap gap-2">
                  {examplePrompts.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => setPrompt(ex)}
                      disabled={isGenerating}
                      className="text-xs px-3 py-2 border border-gray-200 rounded hover:border-gray-400 transition-colors disabled:opacity-50"
                    >
                      {ex.slice(0, 35)}...
                    </button>
                  ))}
                </div>

                <button
                  onClick={generateScene}
                  disabled={!prompt.trim() || isGenerating}
                  className="px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap flex items-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader className="animate-spin" size={18} />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Generate
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Press <kbd className="px-2 py-1 bg-gray-100 rounded border border-gray-300">⌘</kbd> +{' '}
                <kbd className="px-2 py-1 bg-gray-100 rounded border border-gray-300">Enter</kbd> to
                generate
              </p>
            </div>
          </div>

          {/* Canvas and DSL */}
          {scene && (
            <div className="space-y-8">
              <MapCanvas
                isEditMode={isEditMode}
                onToggleEditMode={() => setIsEditMode(!isEditMode)}
              />

              {/* DSL View */}
              {showDSL && (
                <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                    <h3 className="font-semibold">Scene Definition (DSL)</h3>
                  </div>
                  <div className="bg-gray-900 p-6">
                    <pre className="text-gray-100 text-sm font-mono leading-relaxed overflow-auto">
                      {generateDSL()}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!scene && !isGenerating && (
            <div className="max-w-3xl mx-auto text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap size={28} className="text-gray-400" />
              </div>
              <h3 className="text-2xl font-semibold mb-3">Ready to create</h3>
              <p className="text-gray-600 mb-8">
                Describe your system, flow, or process and watch it come to life as an
                animated explainer video
              </p>
              <div className="grid gap-3 max-w-2xl mx-auto">
                {examplePrompts.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(ex)}
                    className="text-left p-5 border-2 border-gray-200 rounded-lg hover:border-black transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 group-hover:text-black">
                        {ex}
                      </span>
                      <ArrowRight
                        size={16}
                        className="text-gray-400 group-hover:text-black"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
