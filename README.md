# Music Canvas – מציירים מוזיקה

A visual music composition tool that transforms your musical imagination into Suno AI prompts.

## Overview

Music Canvas is a web application that enables users to describe an imaginary musical composition visually and convert their musical intentions into high-quality prompts for Suno AI.

**This is NOT** a digital audio workstation (DAW), MIDI editor, notation software, or professional music production tool.

**This IS** a visual language for expressing musical intentions, accessible to everyone - children, students, teachers, creators, and adults with no formal musical or technical knowledge.

## Features

- **Visual Timeline**: Arrange musical elements across time
- **Musical Elements**:
  - Volume (Dynamics): pp, p, mp, mf, f, ff
  - Speed (Tempo): largo, adagio, andante, moderato, allegro, presto
  - Pitch: very-low, low, mid, high, very-high
  - Instruments (Timbre): strings, brass, woodwinds, piano, guitar, drums, synth, voice
  - Mood: happy, sad, energetic, calm, mysterious, dramatic, playful
  - Texture: sparse, light, moderate, rich, dense

- **Interactive Controls**:
  - Drag elements to reposition in time
  - Resize elements to adjust duration
  - Delete elements with hover actions
  - Adjust total composition duration

- **AI Prompt Generation**: Automatic conversion of visual composition to Suno AI-ready text prompts
- **Project Persistence**: Auto-save to browser localStorage
- **Educational Value**: Learn musical concepts through intuitive visual interaction

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## How to Use

1. **Choose a musical element** type (Volume, Speed, Pitch, etc.) from the palette
2. **Select a specific value** for that element (e.g., "Loud" for volume)
3. **Add to Timeline** to place it on your musical canvas
4. **Drag elements** to position them in time
5. **Resize elements** to adjust their duration
6. **Layer multiple elements** to create complex musical textures
7. **Copy each generated field** (Style, Lyrics, Exclude) into Suno AI and review the notes and checklist beside it!

## Technology Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)
- Web Storage API (persistence)

## Architecture

```
src/
├── components/       # React components
│   ├── Header.tsx
│   ├── Timeline.tsx
│   ├── ElementPalette.tsx
│   └── PromptDisplay.tsx
├── types/           # TypeScript type definitions
│   └── music.ts
├── utils/           # Utilities and business logic
│   ├── elementDefinitions.ts
│   ├── promptGenerator.ts   # Orchestrator: canvas -> structured Suno prompt
│   ├── prompt/              # Prompt engine (segmentation, state resolution, style/lyrics/exclude)
│   ├── layout.ts            # Shared canvas geometry
│   └── storage.ts
└── App.tsx          # Main application component
```

## License

Created for educational and creative purposes.
