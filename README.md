# OpenCourse Player

A free, lightweight, offline-first course player for your own video lectures and PDF notes. Turn a folder into a study dashboard without a server, account, database, or installation.

## Quick start

1. Download or clone this repository. If using GitHub, choose **Code → Download ZIP**, then extract it.
2. Open `index.html` in a recent desktop Chrome or Edge browser (double-click is enough).
3. Select **Open folder** and choose the folder with your course files. The browser may ask for permission to read the selected folder.
4. Start studying. The player automatically creates chapters from subfolders and sorts filenames naturally (e.g. 2 before 10).

Example course structure (your media is not part of this repository):

```text
My course/
├── 01 Introduction/
│   ├── 01 Welcome.mp4
│   └── 02 Notes.pdf
└── 02 Basics/
    ├── 01 Variables.mp4
    └── 02 Functions.webm
```

Prefer **Open files** if you want to select several individual files instead of a folder.

## Follow your existing course index

If you already have an HTML lecture index, the player can follow its original chapter and lesson sequence instead of sorting files alphabetically.

1. Open the player and select the **course root folder** containing your videos and PDFs.
2. If the folder has a compatible `index.html` at its root, it is recognized automatically. Otherwise, select **Import index** and choose your existing HTML or JSON index.
3. The sidebar follows your index order, including titles and chapter names. **Up next** shows the following lesson; Previous/Next and Auto-play use this sequence.
4. Any files not listed in the index appear in **Other files**. The index status shows unavailable entries and duplicates. Use **Use folder order** to switch back without losing completion history.

You can also import the index before choosing the folder. The index is remembered for this course in the same browser, when local storage is available. The original HTML is read as data, not executed, and the media stays on your device.

### Supported index formats

HTML files containing a JSON `<script id="courseData" type="application/json">` block (including the gzip/base64 `gzPayload` variant) and JSON manifests in this simple format:

```json
{
  "title": "My course",
  "sections": [
    {
      "title": "Introduction",
      "lessons": [
        {"number": 1, "title": "Welcome", "relPath": "01 Introduction/01 Welcome.mp4"},
        {"number": 2, "title": "Notes", "relPath": "01 Introduction/02 Notes.pdf"}
      ]
    }
  ]
}
```

Paths must be relative to the selected course root. The array order determines chapter and lesson order. Arbitrary HTML pages without structured course data are not supported; convert them to the JSON format above. Only supported local media are included in the progress total, and no referenced URLs are fetched. Progress backups contain progress, not the index; keep a copy of your index for other devices.

## Features

- Recursive folder import with a chapter sidebar, searchable lesson names, and completed/pending filters.
- Existing HTML/JSON course index import, exact lesson ordering, and an up-next preview.
- Native browser video player and embedded PDF viewer.
- Skip backward or forward 10 seconds with player buttons or the Left/Right arrow keys. Shortcuts are inactive while typing, adjusting form inputs, or using PDFs.
- Automatic completion with **10 seconds remaining** by default, configurable from 0 to 300 seconds. 0 means only at the end. PDFs can be completed manually.
- Per-lesson completion, chapter counters, a course progress bar, and manual mark/unmark.
- Playback position and last lesson remembered locally; optionally auto-play the next video.
- Custom course title, default speed (0.75–2×), light/dark/system appearance.
- JSON progress export/import and confirmed reset.
- No dependencies, external scripts, analytics, or media uploads.
- Responsive layout and keyboard-accessible controls.

## Settings and progress

Choose **Settings** to change preferences. Auto-play is off by default. Resume is on. The course title and progress are stored per selected library; preferences apply across libraries.

On reopening the page, select your course folder again. The browser requires a new explicit file selection; files themselves are not copied or stored by the app. Progress and last lesson are restored if browser storage is available.

Folder libraries are identified by their selected root folder name, with lessons identified by relative paths. Use unique root folder names for distinct courses. Renaming/moving lesson files within the folder changes their identifiers. For individual file selection, the filename set identifies the library; select the same set on return. Duplicate filenames in one individual-file selection are skipped.

Automatic completion means reaching the threshold in actual playback, including after seeking; it is not proof of watching an entire lecture. Manually undo completion if needed. Replaying the end can mark the video complete again.

**Backup:** In Settings, export the course's progress JSON. To restore, select the same folder or individual file set, then use **Import JSON**. Import replaces current progress after confirmation. Keep backups if switching browsers, devices, URLs, folders, or private browsing modes. Backups contain relative filenames and progress; do not share them publicly if those names are private.

## Browser and media compatibility

Recent Chrome/Edge are recommended for folder selection, dialog, browser storage, and PDF viewing. Other modern browsers may work, with differences in local file storage, folder picking, codecs, and PDF rendering. If the browser rejects a file, try a compatible MP4 (H.264/AAC) or WebM video. MP4, M4V, WebM, OGV, MOV, MKV and AVI are recognized, but codec/container playback depends on the browser. Use **Open file** to open an item separately; some files may download rather than render. No video conversion is built in.

Local `file://` storage behavior can vary by browser. The player still works without storage, but export a backup before closing. For a consistent web origin in development, run:

```sh
python -m http.server 8000
```

Open http://localhost:8000 in your browser and select your course folder. Only run the server from the project directory; keep private course files outside it. The static app can also run on GitHub Pages. Your selected files stay local in the browser and are not uploaded to Pages.

## Customize

The entire application is one self-contained, unminified `index.html`:

- CSS variables at the top of the file control the theme and layout.
- `Core.defaults` defines initial player settings.
- `Core.buildCourse()` handles supported files and grouping.
- `Core.qualifies()` determines completion near the end.
- The final script handles UI, local storage, the media player, and backups.

Fork the project and adapt it to your own needs. No build step or package manager is required to run it.

## Run automated checks

Node.js 18+ is only required for development checks, not for running the player:

```sh
node --test tests/core.test.cjs
```

## Publish your own GitHub copy

Create a new public repository named `open-course-player` on GitHub (leave it empty), then upload the contents of this folder, including README and LICENSE. Alternatively, from this extracted directory:

```sh
git init -b main
git add index.html README.md LICENSE .gitignore tests .github
git commit -m "Initial release of OpenCourse Player"
git remote add origin https://github.com/YOUR_USERNAME/open-course-player.git
git push -u origin main
```

Or, if the GitHub CLI is installed and signed in:

```sh
gh repo create open-course-player --public --source=. --remote=origin --push
```

To publish the app itself as a live static website, open the repository's **Settings → Pages**, choose **Deploy from a branch**, then choose **main** and **/ (root)**. Save and wait for the deployment. Do not commit any course videos, PDFs, private filenames, or progress backups; the open-source license covers the player code only.

## Contributing

Ideas, accessibility improvements, bug reports and pull requests are welcome. Keep the app offline-friendly and dependency-free. Please include a reproducible example without private course data, run the core checks, and test the affected UI in a modern browser.

## License

MIT. You can use, modify, redistribute, and incorporate the player code into your own projects, subject to the license notice. Bring only media you are authorized to use.
