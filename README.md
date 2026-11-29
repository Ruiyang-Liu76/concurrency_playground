# concurrency_playground

A hands-on C++ concurrency course. The goal is to prepare for interviews at HFT firms and hedge funds.

## How to view the lessons

The lessons are HTML files. GitHub shows only the HTML source, not the page. To see the page, use one of these methods:

- **Browser:** In a terminal, type `open reference/roadmap.html`. The page opens in your default browser.
- **VS Code:** Install the "Live Preview" extension from Microsoft (`ms-vscode.live-server`). Open an HTML file. Click the preview icon at the top right of the editor.

## Start here

1. Read the course map: `reference/roadmap.html`.
2. Do the lessons in sequence: `lessons/`.
3. Write the lab code by hand in `labs/<name>/*.cpp`.
4. Build and run the labs with ThreadSanitizer:

   ```sh
   cmake --preset tsan && cmake --build --preset tsan
   ```

## Files

| File | Content |
| --- | --- |
| `MISSION.md` | The reason for this course, and the result that I want |
| `RESOURCES.md` | Books, talks, tools and communities |
| `reference/` | The course map, the lab toolkit, and other reference pages |
| `lessons/` | One file for each lesson |
| `learning-records/` | Records of what I know. The teacher uses them to choose the next lesson. |
| `NOTES.md` | Notes and rules for the teacher |
