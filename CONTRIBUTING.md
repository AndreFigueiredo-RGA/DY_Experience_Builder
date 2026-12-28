# How to contribute

Internal use only. The clones contain client site content, so keep the repository and the Vercel link private: https://dyexperiencebuilder.vercel.app/index.html

**Workflow: Design, Place, Commit**

## 1. Design
Work in your own Figma playground. When a frame is final, copy it into the matching page section of the Experience Mapping file (file `mjezf5cGQ99LfL6QAjn9pp`, page "Experience Redesign (UX/UI)").
- Name the frame `Page name (version name)`. The text in brackets becomes the dropdown label, exactly as written, for example `PDP - Cable Flex X Station (v2 - Big Img)` shows "v2 - Big Img".
- Add `(WIP)` to anything unfinished. It is skipped.
- Frames ending in "(Clone)" or "(Wireframe)" are reference frames and are not built.

## 2. Place
In Claude Code, open the `dy-clone` folder and say "sync", or paste the link to your frame. It follows `panel/SYNC.md`: it rebuilds the frame as a version of that page, adds it to the dropdown and updates the index. Open `index.html` in your browser and check it (Design, Wireframe, split screen against the Clone). Hard refresh (Cmd+Shift+R) if you see old content.

## 3. Commit
- Create a branch, not `main`: `git checkout -b <your-name>/<page>-<version>`.
- Commit with a clear message and push the branch.
- Open a pull request. One reviewer approves it: **[name to be confirmed by Andre]**.
- Merging to `main` publishes the site through Vercel.

## What you need
- Collaborator access to this GitHub repository and access to the Figma file.
- Claude Code with this repository cloned on your computer.
- Your own GitHub sign-in. Never paste or share tokens or passwords, and do not commit them.

## Avoiding clashes
- One person per page version at a time. Say in the team chat which page and version you are working on before you start.
- Pull the latest `main` before you start and keep your branch to one page version.
- If two people need the same page, use different version names (v2, v3) rather than editing the same file.
- Do not edit another person's version file or the shared `panel/` code without asking.
