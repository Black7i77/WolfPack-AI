# WolfPack AI · v0.4.0

**Wolf Studio** · Android 8.0+ · Experimental build

Build a small game on your phone, watch the wolves plan and test it, then open the code and change it yourself.

[Download the Android APK](https://github.com/Black7i77/WolfPack-AI/raw/refs/heads/main/downloads/WolfPack-AI-v0.4.0.apk) · [SHA-256 checksum](SHA256SUMS) · [Report a bug](https://github.com/Black7i77/WolfPack-AI/issues)

[Previous APK · v0.3.0](https://github.com/Black7i77/WolfPack-AI/raw/refs/heads/main/downloads/WolfPack-AI-v0.3.0.apk) · [Non-Commercial Licence 1.0](LICENSE)

## New in v0.4.0

Open **Game library** to choose a shooter, racer or brick breaker. Use **Mix code** to add HTML, CSS and JavaScript to a copy. Try the pause button example on any of the three new games.

<p><img src="screenshots/Nova-Siege.png" width="30%" alt="Nova Siege space shooter"> <img src="screenshots/Midnight-Circuit.png" width="30%" alt="Midnight Circuit road racer"> <img src="screenshots/Prism-Drop.png" width="30%" alt="Prism Drop brick breaker"></p>

Offline builds use presets. Connected remixing requires the updated relay. The three games passed browser checks, including pause and resume. The AI handoff was tested with a mock server. Physical Android testing is pending.

## Explore the office

<p><img src="screenshots/WolfPack-Review.png" width="310" alt="Luna, Alpha and Ghost in the review office"> <img src="screenshots/WolfPack-Chat.png" width="310" alt="Star Dash test results in pack chat"></p>

Tap Review above the desks to switch offices. Tap the speech bubble to see the conversation. The banter is scripted. Build status and counts come from the current project. Connected builds display model output separately. Luna and Ghost use local pattern checks. Turn off Office animation to pause rotating speech.

Settings includes Code lab for editing and exporting Python, C++ and JS text. Run these externally. GitHub upload opens the main branch upload page of a repository you specify. Review files before committing. Editor drafts are stored locally and can be recovered on relaunch. Do not enter secrets.

## Mix code

Game library fills in the brief. Offline mode matches keywords to presets and supports a limited set of modifiers. It does not implement arbitrary new rules. A plain space game dodges asteroids. Ask for a shooter to fight enemies.

Build one of the three new arcade games, then open Mix code and choose Try a pause button. Select Combine offline as a copy, review the code, then use Preview and Run in sandbox. The mixer inserts HTML, CSS and JavaScript into a copy. It does not resolve conflicts. Python and C++ scratchpads remain separate. Never run untrusted snippets. Exported files run outside the app sandbox when opened externally.

Connected remixing requires this version of relay/server.py. The confirmation covers sending the full selected project and additions to the relay and model. Remove secrets and private data first. Alpha receives the brief, Shadow receives the combined source and plan, and Hunter reviews the generated output. Model context limits can prevent large remixes. Keep your original.

## Local relay option

Install Ollama on your own computer with a local coding model. Use a locally installed model name in OLLAMA_MODEL and set WOLFPACK_TOKEN as described below. Run python3 relay/server.py with those variables exported. This selects the loopback Ollama API on port 11434 instead of the OpenAI provider. Use the same HTTPS reverse proxy and pairing procedure. The phone sends the brief and generated work to your relay. Only use a server you control. No on-device model is bundled.

## Export a project as a test APK

Export the single HTML file to a computer and set up the Android build tools as described below. Run bash package-html.sh /path/to/game.html stardash from this directory. Use a unique short lowercase ID per game. Find build/stardash.apk in the build directory. This offline wrapper has no Internet permission or native bridge. Review code first. Use only for testing. The signing settings are for prototypes.

A small Android coding studio with an animated office. Alpha plans, Shadow writes a single HTML app and Hunter checks the output. The wolves are original pixel sprites drawn in code.

## First flight

1. Install the prototype APK on an Android device with a current Android System WebView. The minimum is Android 8.0 (API 26). The package name is `dev.wolfpack.studio.pack`.
2. Leave the mode set to **Offline**. Tap **Start build** on the prefilled Nova Siege brief.
3. Tap a wolf or **Code** to follow the work. Tap **Build log** after the build to revisit each handoff.
4. Open **Preview**, choose **Play** and drag the ship left and right. The expand icon hides the app bars.
5. Open **Code** to edit a copy, copy the text or save an HTML file with the download icon. Use **Projects** to open, rename, paste or remove files.

This is a prototype signed with a test certificate. A rebuild using a different certificate cannot install over this copy. Export projects before uninstalling or clearing app storage.

## What runs offline

The three roles use local rules, code templates and actual checks. No model is bundled or called in this mode. Pick **Templates** for the supported projects. Phrases outside these starters may need Connected AI or your own HTML.

| Starter | Example brief |
| --- | --- |
| Space shooter | Make a cyan space shooter with triple lasers and shields. |
| Road racer | Build a fast car racing game with extra lives. |
| Brick breaker | Make a pink brick breaker with a wide paddle. |
| Space game | Build an easy space game called “Star Dash” with a blue ship. |
| Focus timer | Make a 7 minute green focus timer. |
| Task list | Create a purple to-do list named “My week”. |
| Memory game | Make a hard memory game with pink cards. |
| Sketch pad | Make a sketch pad with a gold pen. |

Use a quoted title, a named colour, easy or hard for the games, or 1–99 minutes for a timer. Each build produces a self-contained HTML file. It can be edited and run in a modern browser. The studio itself is the Android app. It does not compile individual projects into APKs.

Hunter checks for basic document structure, viewport, linked assets and interactive controls. For unmodified local builds, Hunter loads a hidden copy in a restricted frame and runs two additional control checks. These are small smoke tests. They do not certify correctness or safety. The example projects are bundled samples with structure checks only.

Projects are held in Android WebView local storage. Preview sessions reset when you leave or refresh. The task list can use browser storage when exported and opened in a browser that allows it. Keeping your work requires exporting it before uninstalling. If storage fills, the app warns about session-only projects.

## Bring in another project

In **Projects → Paste HTML**, paste one complete HTML document and choose **Save copy**. You can also edit any existing project. Custom files require a second tap before running. The embedded preview permits JavaScript but blocks direct network requests, form submissions, native access and same-origin storage. Use trusted code and non-sensitive sample data. A program that never returns can still hang the preview. An exported file runs with the permissions of the browser you use to open it.

## Optional connected mode

The included private relay uses the OpenAI Responses API. Three separate calls handle planning, code generation and static review. Shadow's text is streamed. The reviewer receives the brief and generated code. The relay does not execute user code. Model review is separate from the local structural checks. This is a sequential workflow. No server is deployed and no API key is included.

**Charges and data.** Confirming a connected build sends your brief and work to your chosen server and OpenAI. API usage can cost money. A ChatGPT Business subscription does not sign you in to this app. Never put an OpenAI key in the mobile app or source tree. A stop request cancels the local operation. Upstream requests already in progress may still cost money.

For a private development setup, on your own server with Python 3.10 or newer, set `OPENAI_API_KEY` securely in the environment and choose a Responses-compatible model available to your API project. Choose one supporting streaming text and at least 12,000 output tokens. No external Python packages are required.

```bash
export OPENAI_MODEL='your-model-id'
export WOLFPACK_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')"
export WOLFPACK_CALLS_PER_HOUR=12
python3 relay/server.py
```

- Keep the generated `WOLFPACK_TOKEN` in your secrets manager for pairing. It is a separate bearer secret. Avoid logging or sharing it. The example generates a fresh token whenever you run the export command.
- The relay binds to `127.0.0.1:8717`. Set `PORT` to change it. Put a trusted HTTPS reverse proxy in front of the single route `POST /v1/pack`. Use a valid certificate trusted by Android. Disable response buffering and allow long streaming responses. Keep this personal prototype behind access controls. The built-in call cap is process-local and resets on restart. Configure separate usage controls with your provider.
- Tap **Offline → Connected AI**, enter your HTTPS origin with no subpath and the pairing token. The app holds these only in memory. Confirm each build separately. Switch to **Offline templates** to disconnect.
- This is a development relay for a single owner. Before any shared deployment, add per-user authentication, independent quotas, request limits, observability that excludes project content and service hardening.

Official references include [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create), [stream events](https://developers.openai.com/api/docs/guides/streaming-responses), [API key safety](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety) and [billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform).

## Build the APK

Open the folder containing `settings.gradle` in Android Studio with Android SDK 35 and JDK 17. The Gradle project uses Android Gradle Plugin 8.7.3. With a compatible local Gradle installation, run `gradle :app:assembleDebug`. A Gradle wrapper and binaries are not included.

The standalone build script provides a second path. It was used to package this prototype. It uses the platform SDK, build tools, a Java compiler, Python 3 and keytool.

```bash
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
bash build-apk.sh
```

By default it uses platform 35 and build tools 35.0.0. Set `BUILD_TOOLS` and `ANDROID_JAR` for other SDK locations. Set `ECJ_JAR` to use the Eclipse compiler in place of javac. Output goes to `build/`. Your local prototype certificate is generated outside the project in `~/.android/wolfpack-prototype.jks`. Back it up privately if you want to install your own subsequent builds as updates. Use a separately managed release key for publishing.

## Tests

```bash
python3 -B tests/test_relay.py -v
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/workflows.cjs
```

Set `CHROME_BIN` to a local Chromium executable if needed. The browser test intercepts the exact app assets, exercises multiple viewport sizes, builds projects, launches a game, checks export contents, tests persistence, edits and cancellation, and simulates the Android message port and model responses. The relay suite uses loopback HTTP and fixtures. Neither test spends API credits.

The test build passed signature and alignment verification. The app screens and workflows were tested in headless Chromium. A physical Android installation, the native file picker, clipboard and live paid model calls remain unverified.

## Source map

- `app/src/main/java/dev/wolfpack/studio/MainActivity.java` handles the local WebView, insets, back action, clipboard, document picker and optional HTTPS relay.
- `app/src/main/assets/office.js` draws the wolves, workstations and city.
- `app/src/main/assets/studio.js` handles navigation, project history, the editor, the build log and job lifecycle.
- `app/src/main/assets/builders.js` contains the offline generators and smoke checks.
- `relay/server.py` implements the optional private service.
- DM Sans, DM Mono and Space Grotesk are bundled with their respective SIL Open Font License 1.1 notices under `app/src/main/assets/`.

