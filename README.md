# gemini-video-intelligence

Analyze Instagram reels using Google Gemini to generate creator profiles.

## Installation

```bash
bun install
```

## Environment Variables

Set your Google Gemini API key:

```bash
export GOOGLE_GEMINI_API_KEY=your_api_key
```

## Usage

### Analyze Reels

Analyze video files matching a glob pattern and generate a creator profile:

```bash
bun src/analyze-reels.ts './reels/*.mp4'
```

### Upload Files

Upload video files to Google's file storage:

```bash
bun src/upload-files.ts './reels/*.mp4'
```

### List Files

List all uploaded files in Google's file storage:

```bash
bun src/list-files.ts
```

### Prune Files

Delete all uploaded files from Google's file storage:

```bash
bun src/prune-files.ts
```
