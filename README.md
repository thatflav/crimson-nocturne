# Crimson Nocturne

**Silk 1.2 · Animated wallpaper for KDE Plasma 6**

Leave the desktop open and the portrait keeps breathing, blinking and following your cursor. Crimson characters drift from the hair toward the left side of the screen. Focus a window and the eyes close. The animation stops until you return to the desktop.

![Silk 1.2 in Qt, with a red-haired ASCII portrait on the right and a trail of characters drifting left](docs/preview.png)

## Install

Tested on CachyOS with KDE Plasma 6 and Wayland. The wallpaper uses QML, JavaScript and a bundled PNG. It needs no build step, network service or administrator privileges.

[Download the ZIP](https://github.com/thatflav/crimson-nocturne/archive/refs/heads/main.zip) and extract it, or clone with `git clone https://github.com/thatflav/crimson-nocturne.git`. From the directory containing this README, run

```sh
sh install.sh
```

Right-click the desktop, open **Configure Desktop and Wallpaper**, and select **Crimson Nocturne Silk 1.2** under **Wallpaper Type**. Click **Apply**. If the list was already open, close it and reopen it.

The installer copies the plugin to `$XDG_DATA_HOME/plasma/wallpapers/local.crimson.silk12`. The default location is `~/.local/share/plasma/wallpapers/local.crimson.silk12`. It leaves earlier versions in place and refuses to overwrite an existing 1.2 installation.

## When does it pause?

| Desktop state | Behaviour |
| --- | --- |
| Desktop visible with no active application, even after long periods of inactivity | Targets 24 FPS |
| Show Desktop enabled | Animation resumes |
| A window or game has focus, even if it covers only part of the screen | Eyes close and the animation timer stops |

Focus comes from Plasma's task model. A small focused terminal can pause the wallpaper even when most of the portrait is visible. Cursor tracking uses desktop hover events.

## How it works

- [main.qml](local.crimson.silk12/contents/ui/main.qml) handles window focus, pointer input, frame timing and layout. The portrait sits at the bottom right and leaves room for desktop icons.
- [motion.js](local.crimson.silk12/contents/ui/motion.js) animates the eyes, hair and 208 drifting characters. It caches the position, rotation and opacity of each character as the 60-second loop plays. At 24 FPS the cache holds 1,440 frames, about 4.6 MiB of numeric data.
- The hair renderer groups neighbouring strips with matching vertical offsets. The eye layer redraws when the gaze or eyelids change. Blinks and cursor movements run independently of the loop.

## Performance on one desktop

One 60-second sample per state on a Ryzen 7 5800X3D and Radeon RX 7900 XTX with a 4K 120 Hz display. CPU percentages are relative to one logical CPU. GPU readings cover the whole card.

| State | plasmashell CPU | KWin CPU | GPU busy | GPU power |
| --- | ---: | ---: | ---: | ---: |
| Silk 1.1 active | 40.04% | 1.53% | 6.03% | 51.02 W |
| Silk 1.2 active | 26.18% | 2.50% | 7.75% | 53.27 W |
| Silk 1.2 paused | 0.02% | 0.00% | 4.02% | 42.12 W |
| Static image | 0.02% | 0.25% | 4.00% | 42.07 W |

Combined Plasma and KWin CPU use fell by about 31% between active versions. GPU power rose by 2.25 W in the same comparison. The paused and static readings were nearly identical in this run. The paused test used a focused terminal, while the static test had all windows minimized. Results vary with display settings and background activity.

### Run the comparison

[compare.py](compare.py) is an optional Linux benchmark. It uses Python 3's standard library, reads process counters from `/proc`, and looks for AMD GPU sensors in `/sys`. Its prompts are in Romanian.

```sh
python3 compare.py
```

Select each state manually before pressing Enter. You have 10 seconds to arrange the desktop before each 60-second measurement. The script does not check which wallpaper is selected.

1. Silk 1.1 active, all windows minimized. If you only have 1.2, use this first pass as a warm-up and discard the result.
2. Silk 1.2 active, all windows minimized.
3. Silk 1.2 paused, terminal focused.
4. Static wallpaper, all windows minimized.

## Remove or reinstall

Switch to another wallpaper first. Move the installed plugin folder outside the wallpaper directory. This command keeps a timestamped backup in your home directory.

```sh
mv "${XDG_DATA_HOME:-$HOME/.local/share}/plasma/wallpapers/local.crimson.silk12" \
   "$HOME/crimson-silk12-backup-$(date +%Y%m%d-%H%M%S)"
```

To reinstall, run `sh install.sh` again from the project directory.

## License

[MIT](LICENSE) © 2026 ThatFlav
