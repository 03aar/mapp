# Map - AI Explainer Video Generator

A production-ready application that generates animated explainer videos from natural language descriptions using Claude AI and Remotion.

## Features

- **AI-Powered Generation**: Uses Claude AI to convert natural language descriptions into structured scene definitions
- **Visual Drag-and-Drop Editor**: Edit entity positions with an intuitive drag-and-drop interface
- **Real-Time Preview**: Watch your explainer come to life with beat-by-beat animation
- **Video Export**: Export your explainers as high-quality MP4 videos using Remotion
- **DSL View**: View and edit the scene definition in a human-readable DSL format
- **Black & White Design**: Clean, minimal aesthetic focusing on clarity

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **State Management**: Zustand
- **AI Integration**: Anthropic Claude API
- **Video Rendering**: Remotion
- **Animations**: Framer Motion, React Draggable

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Anthropic Claude API key ([Get one here](https://console.anthropic.com/))

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/03aar/mapp.git
cd mapp
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
CLAUDE_MODEL=claude-3-sonnet-20240229
```

4. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Generating an Explainer

1. Enter a description of what you want to explain in the text area
2. Click "Generate" or press `Cmd/Ctrl + Enter`
3. Wait for Claude to generate the scene structure
4. Watch the preview animation

### Example Prompts

- "Show how an API request flows from client to server to database"
- "Explain how Stripe processes a payment"
- "Show a user onboarding journey from signup to active user"
- "Demonstrate how OAuth authentication works"

### Editing Entities

1. Click "Edit Mode" in the canvas header
2. Drag entities to reposition them
3. Click "View Mode" to return to preview mode

### Playing Animation

1. Click "Play" to start the beat-by-beat animation
2. Use the timeline to jump to specific beats
3. Watch the narration update for each beat

### Exporting Video

1. Click "Export MP4" in the canvas header
2. Wait for Remotion to render the video (this may take a few minutes)
3. The video will download automatically when complete

### Viewing DSL

1. Click "View DSL" in the header
2. See the structured scene definition
3. Use this format to manually create or edit scenes

## Project Structure

```
mapp/
├── components/          # React components
│   ├── Arrow.tsx       # Arrow rendering component
│   ├── MapCanvas.tsx   # Main canvas with drag-and-drop
│   └── DraggableEntity.tsx
├── lib/                # Utilities and state
│   ├── types.ts        # TypeScript type definitions
│   └── store.ts        # Zustand state management
├── pages/              # Next.js pages
│   ├── api/           # API routes
│   │   ├── generate-scene.ts  # Claude API integration
│   │   └── export-video.ts    # Remotion video export
│   ├── _app.tsx
│   ├── _document.tsx
│   └── index.tsx       # Main application
├── remotion/           # Remotion video components
│   ├── Root.tsx
│   └── SceneComposition.tsx
├── styles/
│   └── globals.css
└── public/
    └── videos/         # Exported videos (auto-generated)
```

## API Routes

### POST /api/generate-scene

Generates a scene structure from a natural language prompt.

**Request:**
```json
{
  "prompt": "Show how an API request flows from client to server"
}
```

**Response:**
```json
{
  "scene": {
    "title": "API Request Flow",
    "entities": [...],
    "arrows": [...],
    "beats": [...]
  }
}
```

### POST /api/export-video

Exports a scene as an MP4 video.

**Request:**
```json
{
  "scene": { ... }
}
```

**Response:**
```json
{
  "success": true,
  "videoUrl": "/videos/scene-1234567890.mp4"
}
```

## Configuration

### Environment Variables

- `ANTHROPIC_API_KEY`: Your Anthropic Claude API key (required)
- `CLAUDE_MODEL`: Claude model to use (default: claude-3-sonnet-20240229)

### Video Export Settings

Edit `remotion.config.ts` to customize video export settings:

```typescript
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
```

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Troubleshooting

### "ANTHROPIC_API_KEY not configured" error

Make sure you've created a `.env` file and added your API key. Restart the development server after adding it.

### Video export fails

Video export requires significant CPU resources. Make sure:
- You have enough disk space
- Node.js has sufficient memory allocated
- FFmpeg is installed (Remotion will prompt you to install it)

### Entities not dragging

Make sure you're in "Edit Mode" - click the "Edit Mode" button in the canvas header.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for any purpose.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- AI powered by [Anthropic Claude](https://www.anthropic.com/)
- Video rendering by [Remotion](https://www.remotion.dev/)

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
