# Bria AI Studio

🚀 **Live demo:** [https://neon-gelato-3e15e6.netlify.app](https://neon-gelato-3e15e6.netlify.app)

A full-featured web app for AI image generation and editing, powered by the [Bria AI API](https://platform.bria.ai).

## Features

| Category | Capabilities |
|----------|-------------|
| 🎨 Generate | Text-to-image (FIBO), multi-result, aspect ratio, resolution |
| 🖼️ Background | Remove, replace, blur, erase foreground, crop foreground |
| ✏️ Edit | Natural language edit, add/replace/erase objects by text |
| 🎭 Mask | GenFill inpaint, erase with mask |
| 🔄 Transform | Restyle (13 styles), relight (14 types), reseason, expand, enhance, upscale 2×/4× |
| 🔧 Restore | Restore old photos, colorize, sketch → photo |
| 📦 Product | Lifestyle shot, product integrate |
| 🔀 Blend | Composite / texture blend |

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/bria-studio.git
cd bria-studio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up your API key

```bash
cp .env.example .env
```

Edit `.env` and add your Bria API key:

```
VITE_BRIA_API_KEY=your_bria_api_key_here
```

Get your key at [platform.bria.ai](https://platform.bria.ai).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build for Production

```bash
npm run build
npm run preview
```

## Tech Stack

- [React 18](https://react.dev) + TypeScript
- [Vite 8](https://vite.dev) (with API proxy to avoid CORS)
- [Bria AI API](https://docs.bria.ai)

## License

MIT
