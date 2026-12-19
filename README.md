# Crimson Nocturne

**Animated wallpaper for KDE Plasma 6**

Leave the desktop open and the portrait keeps breathing, blinking and following your cursor. Crimson characters drift from the hair toward the left side of the screen. Focus a window and the eyes close. The animation stops until you return to the desktop.

![Crimson Nocturne in Qt, with a red-haired ASCII portrait on the right and a trail of characters drifting left](docs/preview.png)

## Install

Tested on CachyOS with KDE Plasma 6 and Wayland. The wallpaper uses QML, JavaScript and a bundled PNG. It needs no build step, network service or administrator privileges.

[Download the ZIP](https://github.com/thatflav/crimson-nocturne/archive/refs/heads/main.zip) and extract it, or clone with `git clone https://github.com/thatflav/crimson-nocturne.git`. From the directory containing this README, run

```sh
sh install.sh
```

Right-click the desktop, open **Configure Desktop and Wallpaper**, and select **Crimson Nocturne** under **Wallpaper Type**. Click **Apply**. If the list was already open, close it and reopen it.

The installer copies the plugin to `$XDG_DATA_HOME/plasma/wallpapers/io.github.thatflav.crimsonnocturne`. The default location is `~/.local/share/plasma/wallpapers/io.github.thatflav.crimsonnocturne`. The installer stops if this directory already exists.

## When does it pause?

| Desktop state | Behaviour |
| --- | --- |
| Desktop visible with no active application, even after long periods of inactivity | Targets 24 FPS |
| Show Desktop enabled | Animation resumes |
| A window or game has focus, even if it covers only part of the screen | Eyes close and the animation timer stops |

Focus comes from Plasma's task model. A small focused terminal can pause the wallpaper even when most of the portrait is visible. Cursor tracking uses desktop hover events.

## How it works

- [main.qml](io.github.thatflav.crimsonnocturne/contents/ui/main.qml) handles window focus, pointer input, frame timing and layout. The portrait sits at the bottom right and leaves room for desktop icons.
- [motion.js](io.github.thatflav.crimsonnocturne/contents/ui/motion.js) animates the eyes, hair and 208 drifting characters. It caches the position, rotation and opacity of each character as the 60-second loop plays. At 24 FPS the cache holds 1,440 frames, about 4.6 MiB of numeric data.
- The hair renderer groups neighbouring strips with matching vertical offsets. The eye layer redraws when the gaze or eyelids change. Blinks and cursor movements run independently of the loop.

## Performance on one desktop

One 60-second sample per state on a Ryzen 7 5800X3D and Radeon RX 7900 XTX with a 4K 120 Hz display. CPU percentages are relative to one logical CPU. GPU readings cover the whole card.

| State | plasmashell CPU | KWin CPU | GPU busy | GPU power |
| --- | ---: | ---: | ---: | ---: |
| Active | 26.18% | 2.50% | 7.75% | 53.27 W |
| Paused | 0.02% | 0.00% | 4.02% | 42.12 W |
| Static image | 0.02% | 0.25% | 4.00% | 42.07 W |

The paused and static readings were nearly identical in this run. The paused test used a focused terminal, while the static test had all windows minimized. Results vary with display settings and background activity.

### Run the comparison

[compare.py](compare.py) is an optional Linux benchmark. It uses Python 3's standard library, reads process counters from `/proc`, and looks for AMD GPU sensors in `/sys`. Follow the prompts in the terminal.

```sh
python3 compare.py
```

Select each state manually before pressing Enter. You have 10 seconds to arrange the desktop before each 60-second measurement. The script does not check which wallpaper is selected.

1. Active, all windows minimized.
2. Paused, terminal focused.
3. Static wallpaper, all windows minimized.

## Remove or reinstall

Switch to another wallpaper first. Move the installed plugin folder outside the wallpaper directory. This command keeps a timestamped backup in your home directory.

```sh
mv "${XDG_DATA_HOME:-$HOME/.local/share}/plasma/wallpapers/io.github.thatflav.crimsonnocturne" \
   "$HOME/crimson-nocturne-backup-$(date +%Y%m%d-%H%M%S)"
```

To reinstall, run `sh install.sh` again from the project directory.

## License

[MIT](LICENSE) © 2026 ThatFlav
