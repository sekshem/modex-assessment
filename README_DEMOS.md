# Demo Recording Guide

Instructions for creating GIFs and screenshots to showcase the Ticket Booking System.

---

## Prerequisites

### Option 1: Peek (Linux - Recommended for GIFs)

```bash
# Ubuntu/Debian
sudo apt install peek

# Fedora
sudo dnf install peek

# Arch
sudo pacman -S peek
```

### Option 2: FFmpeg (Cross-platform)

```bash
# Ubuntu/Debian
sudo apt install ffmpeg

# macOS
brew install ffmpeg

# Windows
# Download from https://ffmpeg.org/download.html
```

### Option 3: Built-in Tools

- **macOS**: Use QuickTime Player or `screencapture` command
- **Windows**: Use Xbox Game Bar (Win+G) or Snipping Tool
- **Linux**: Use `import` (ImageMagick) or `gnome-screenshot`

---

## Recording GIFs

### Method 1: Using Peek (Linux)

```bash
# Start the application
npm run dev  # Backend
cd frontend && npm run dev  # Frontend

# In another terminal, run peek
peek

# Or use the script
chmod +x scripts/record-demo.sh
./scripts/record-demo.sh booking-flow
```

**Peek Usage**:
1. Click and drag to select area
2. Click record button
3. Perform your demo
4. Click stop
5. GIF is saved automatically

### Method 2: Using FFmpeg

```bash
# Record 10 seconds of screen
ffmpeg -f x11grab -s 1920x1080 -i :0.0 \
       -t 10 -r 15 \
       -vf "fps=15,scale=800:-1:flags=lanczos" \
       demo.gif

# Or use the script
chmod +x scripts/record-demo.sh
./scripts/record-demo.sh
```

### Method 3: Using Online Tools

- **ScreenToGif** (Windows): https://www.screentogif.com/
- **Kap** (macOS): https://getkap.co/
- **Gifox** (macOS): https://gifox.io/

---

## Recommended Demos to Record

### 1. Booking Flow (30-60 seconds)

**Steps**:
1. Show home page with slots
2. Click on a slot
3. Show seat grid
4. Select multiple seats
5. Submit booking
6. Show confirmation

**Command**:
```bash
./scripts/record-demo.sh booking-flow
```

### 2. Concurrency Test (30 seconds)

**Steps**:
1. Open terminal
2. Run concurrency test
3. Show output
4. Verify no overbooking

**Command**:
```bash
./scripts/record-demo.sh concurrency-test
```

### 3. Live Updates (20 seconds)

**Steps**:
1. Show booking page
2. Toggle live updates on
3. Show updating indicator
4. Demonstrate seat availability changing

**Command**:
```bash
./scripts/record-demo.sh live-updates
```

### 4. Admin Features (30 seconds)

**Steps**:
1. Navigate to admin page
2. Create new slot
3. Show slot in list
4. Show slot details

**Command**:
```bash
./scripts/record-demo.sh admin-features
```

---

## Capturing Screenshots

### Using the Script

```bash
chmod +x scripts/capture-screenshots.sh
./scripts/capture-screenshots.sh
```

The script will prompt you to:
1. Navigate to each screen
2. Press Enter to capture
3. Screenshots saved to `docs/screenshots/`

### Manual Screenshots

#### macOS
```bash
# Full screen
screencapture screenshot.png

# Selected area (interactive)
screencapture -i screenshot.png

# Window
screencapture -w screenshot.png
```

#### Linux
```bash
# Full screen
import -window root screenshot.png

# Selected area
import screenshot.png

# Using gnome-screenshot
gnome-screenshot -a -f screenshot.png
```

#### Windows
- Use Snipping Tool (Win+Shift+S)
- Or Xbox Game Bar (Win+G)

---

## Optimizing GIFs

### Reduce File Size

```bash
# Using gifsicle
gifsicle -O3 --colors 256 input.gif -o output.gif

# Using ffmpeg
ffmpeg -i input.gif -vf "fps=10,scale=800:-1:flags=lanczos" \
       -c:v gif output.gif
```

### Recommended Settings

- **FPS**: 10-15 (lower = smaller file)
- **Resolution**: 800px width (or smaller)
- **Colors**: 256 colors max
- **Duration**: 10-30 seconds

---

## Adding to README

After creating GIFs, add them to your README:

```markdown
## Demo

### Booking Flow
![Booking Flow](docs/demos/booking-flow.gif)

### Concurrency Test
![Concurrency Test](docs/demos/concurrency-test.gif)
```

---

## Tips

1. **Prepare First**: Have the app running and know what you'll demonstrate
2. **Clean Screen**: Close unnecessary windows
3. **Good Resolution**: Use 1920x1080 or higher
4. **Smooth Actions**: Perform actions slowly and clearly
5. **Short Duration**: Keep GIFs under 30 seconds
6. **Optimize**: Compress GIFs before committing

---

## Troubleshooting

### Peek not recording
- Check if you have permission to record screen
- Try running with `sudo` (not recommended)
- Use alternative tool

### FFmpeg errors
- Check display server (X11/Wayland)
- Verify screen resolution
- Try different input format

### Large file sizes
- Reduce FPS (use 10 instead of 15)
- Reduce resolution
- Use gifsicle to optimize

---

**Happy Recording!**

