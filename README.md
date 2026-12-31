# Hermes Voice Lab

**Play a voice with your hands.** Hold a key and drag the tongue from *ah* to *ee*. Seal the lips and the sound dies away. Open the nasal port and the same note turns into a hum.

[Play in your browser](https://adolanium.github.io/hermes-voice-lab/) · [Hear the trio](docs/media/till-the-stars-fade-trio.wav) · [Hear the speaking voice](docs/media/rain.wav) · [Install in Hermes Desktop](#install) · [Build an offline copy](#offline-instrument)

[![Voice Lab playing G4 on the Signature voice, with the vocal tract, vowel pad, keyboard and loop deck visible](docs/media/voice-lab-instrument.png)](https://adolanium.github.io/hermes-voice-lab/)

A Rust engine compiled to WebAssembly models the vocal folds, mouth and nose. The portrait and the sound respond to the same controls. Synthesis runs locally, with no voice samples, microphone or speech service. The default voice is an original fictional interpretation of Nous Girl.

## Try it in a minute

1. **Pick a voice.** Press **Play demo** for [*Paper Moon*](docs/media/paper-moon.wav), a four-bar duet with a baritone. Switch from Signature to Airy and try it again. Your score stays intact.
2. **Shape a note.** Tap a vowel, drag across the pad or move a handle on the portrait. Hold a piano key and press **Roll** or **Growl**. Open **Controls** to adjust the vocal folds, mouth and recording chain.
3. **Build a loop.** Press **Use beat** below the keyboard. The deck copies your current **Beat** pattern at its exact tempo. Press **Overdub** and play a phrase. Recording starts on the first sound and stops after one cycle. Play another part, adjust the layers and choose **Save loop WAV**.

Prefer to set the tempo by ear? Start with **Record**, play something and press **Finish** to set the loop length. The deck holds four stereo layers up to 30 seconds each. Press **Finish** early on an overdub to leave the rest of that pass silent. Mute or remove individual layers to try different arrangements. **Undo removal** restores the last deleted layer until you add or remove another one.

**Save the mix before closing the window or changing conversations.** The deck keeps audio in memory. **Save loop WAV** writes one cycle of the audible layers at the audio device’s sample rate. **Save project** keeps the editable instrument and score. **Export WAV** renders the selected project mode.

<details>
<summary>Explore the voice controls, pronunciation and beat sequencer</summary>

In **Play**, select **Velvet** and open **Controls** to adjust the voice and recording chain.

![Velvet voice controls for breath, vibrato, vocal quality, microphone distance and EQ](docs/media/voice-lab-play.png)

In **Speak**, watch the pronunciation highlight move through [“Hello there. Can you hear the rain?”](docs/media/rain.wav)

![Speak highlighting the first sound in “rain” as the tongue moves into position](docs/media/voice-lab-speak.png)

In **Beat**, choose **Bounce** and press **Play** to follow the pattern across the 16 steps.

![Bounce playing on the beat sequencer in the dark theme](docs/media/voice-lab-dark.png)

</details>

## Sing *Till the Stars Fade*

[Three voices](docs/media/till-the-stars-fade-trio.wav) · [Double-tracked lead](docs/media/till-the-stars-fade.wav) · [Editable project](docs/media/till-the-stars-fade.voicelab.json)

Open the project with **Open project**. Press **Sing** for the lead, or open **Clip studio** and press **Play arrangement** for the trio. Try muting the bass and listening to the two upper voices on “hand.” The vowel moves across two pitches before both singers close the word together.

![The Lyric voice singing “hand” with Double track selected and vibrato set to enter halfway through the word](docs/media/voice-lab-sing.png)

To try the lead with your own voice settings, choose **Sing → Examples → Till the Stars Fade**. This replaces the current score. **Duet → Off** isolates the lead. **Double track** sings it twice with small differences in timing, pitch and breath, placing the takes on opposite sides of the stereo field. For a different color, try **Velvet** for a softer mezzo or **Belt** for a firmer attack.

- **Humanize** controls small changes in tuning, breath and vocal effort. **Vibrato depth** sets the amount of vibrato on sustained vowels. Turn both down for a steady held tone.
- **Direct word** lets you choose exactly where vibrato starts. Choose **Straight** for a single word, or **After 75%** for a late entrance.
- **Live** uses the same vowel shaping and delayed vibrato as the score. Hold a key to sustain a syllable and release it to finish the word. Double tracking applies to score playback and export.

## Look inside a note

Choose **3D airway** and drag to rotate, or focus the model and use the arrow keys. **Home** resets the view. Move **Inspect** from the throat to the lips, across the nasal port and through the nose. Try *father* and *hum* while watching Oral 44, the last section at the lips.

![The 3D airway during a held note, with a beat and an overdub on the loop deck](docs/media/voice-lab-airway-3d.png)

Each ring shows the area of one acoustic section. Brightness follows the engine’s sound energy. The bend is schematic. **Analysis scopes** opens the area profile, spectrum, output waveform and glottal pulse.

![Live analysis of a held G4 showing the airway, spectrum, waveform and glottal flow](docs/media/voice-lab-analysis.png)

In **Controls**, raise **Tip closure** all the way and hold a key. Keep the tongue in place and raise **Nasal** to hear the same closure turn into a hum.

| /d/ · Nasal port shut | /n/ · Nasal port open |
|---|---|
| ![The tongue seals the ridge and blocks airflow](docs/media/voice-lab-airway-sealed.png) | ![The tongue stays at the ridge while air flows through the nose](docs/media/voice-lab-airway-nasal.png) |

## Offline instrument

With Node and npm installed, run these commands from the repository root.

```bash
npm ci
npm run build:offline
```

Open `release/voice-lab.html` in Chromium. The file contains the engine, dictionary, artwork, workers and licenses. It runs directly from disk. Use **Save project** to keep a portable copy of your work, especially if your browser blocks local storage. Agent tools and **Jam with Hermes** require the Desktop plugin.

## Install

```bash
hermes plugins install Adolanium/hermes-voice-lab/plugin --enable
```

1. Run the command above. Hermes clones only the [`plugin/`](plugin/) folder (about 3 MB) into your profile's plugins folder and enables the agent side.
2. Restart the gateway so the plugin's routes mount.
3. In Hermes Desktop, open **Capabilities → Plugins**, enable **Voice Lab**, and open it from the sidebar or the command palette (**Open Voice Lab**).

Hermes warns that this is a custom source, not from the Hermes catalog. Update with `hermes plugins update hermes-voice-lab` and restart the gateway (until it restarts, it keeps the old backend, which refuses projects saved by the new UI), remove with `hermes plugins remove hermes-voice-lab`. Without Git, copy the `plugin/` folder to `$HERMES_HOME/plugins/hermes-voice-lab/` by hand (or unpack the archive from `npm run package`) and run `hermes plugins enable hermes-voice-lab`.

Voice Lab needs Hermes 1.1.0 or later. You need neither Rust nor npm: `plugin/` ships the compiled WebAssembly engine, the desktop bundle and the Node renderer. Agent-side rendering uses Node 20+, which the Hermes runtime provides. Sound starts when you interact with the instrument.

## Clip studio

[![Lead, Echo and Bass singing Night Wire together in Clip studio](docs/media/voice-lab-trio.jpg)](demo/clips/night-wire.mp4)

[Watch *Night Wire*](demo/clips/night-wire.mp4) · [Watch Echo answer the lead](demo/clips/night-wire-call-and-response.mp4) · [Open the editable project](demo/clips/night-wire.voicelab.json)

Open **Clip studio** and play *Night Wire*. The lead, echo and bass enter separately. Watch each singer turn toward the active part during a rest. The glances follow the score when you change the arrangement.

- Edit each part’s melody, words, voice, level and stereo position. **Avatar color**, **Expression** and **Beat movement** control how each singer performs. Choose **Still** to keep the portrait steady while the mouth follows the lyrics.
- **Import full score** reads up to three pitched MIDI or MusicXML parts on one timeline, including opening rests. The first tempo applies throughout. You can also import parts individually.
- **Export video** records the performance in real time with stereo sound. Keep the studio visible. Your browser selects MP4 or WebM. Use **Export an excerpt** to select a time range for playback, video and WAV. Save the project JSON to edit the arrangement later.

## More performances

<details>
<summary>Watch live demos in Hermes Desktop and hear earlier voice renders</summary>

**Jam with Hermes:** [20 s clip](docs/media/voice-lab-jam.mp4). You play a phrase on the keys and pause. Hermes Agent (here DeepSeek V4.1 Flash) writes a sung answer, and she sings it. The agent's thinking time is sped up 6× and 4×, and the clip says so.

**Film:** [Voice Lab in Hermes Agent](docs/media/voice-lab-film.mp4) (88 s, 1080p). A real model (DeepSeek V4.1 Flash) writes a song and a beat for her, then the instrument, a jam with the agent, and the lounge act. Waits for the model are fast-forwarded, and the captions say by how much.

**Demo:** [Voice Lab in Hermes Agent Desktop](docs/media/hermes-demo.mp4) (86 s, 1080p). It shows the whole Hermes window. You ask the agent for a silly song. The agent writes one and hands it to Voice Lab. She sings it live, with a band that plays her melody. Then the physics: seal the tongue and the sound stops; open the nose and she hums. Last, a dive through her mouth into the full act. The agent turn was recorded with a scripted stand-in model, so the reply text is fixed. The tool calls, the plugin and the engine are real. Sources and rebuild steps are in [`demo/`](demo/README.md).

**Watch:** [Boop Bop, Live!](docs/media/boop-bop-song.mp4) (41 s, 1080p). She does a short lounge set: patter ("Hello, hello! Is this thing on?"), scat, a verse about her own tongue, lips, nose and jaw with the inside view open, a brag ("No samples. No auto tune. Just physics!"), a beatbox break and a bow. Sound and picture come from one offline engine run, frame by frame, so the mouth, the inside view and the floating words are in exact sync with the audio.

**Earlier renders** (48 kHz mono): [phrase, Signature voice](docs/media/speech-signature.wav) · [song with lyrics](docs/media/song-signature.wav) · [Warm voice](docs/media/speech-warm.wav) · [Airy voice](docs/media/speech-airy.wav) · [vowel glide /ɑ i u o æ ɝ/](docs/media/vowels.wav)

</details>

## What you can do

- **Play.** It is an instrument: grab the tongue, jaw or lips on the portrait, or touch the vowel pad, and she sounds while you hold, the shape changing under your finger. The pad morphs whole calibrated vowel shapes (jaw, lips and tongue together). While a note sounds, hold **Hum**, **Seal lips**, **Roll** or **Growl** to articulate over it, and slide **Body** from a child's tract through hers to an adult man's with the pitch held. Play notes from the on-screen or computer keyboard (A through the semicolon key, Z/X for octaves, or focus a piano key and use Left/Right and Space) or a MIDI keyboard (the **MIDI** button asks for access). Pitch, effort, tension (glottal pulse shape), breath, vibrato and humanize are independent of the tract shape. Voice quality has four physical controls: **falsetto** (thin folds that never quite close), **fry** (paired, creaky pulses), **growl** (the ventricular folds flapping at half the pitch) and **twang** (a narrowed epilarynx that rings at 2.5–4 kHz). She can also make sounds without lung air: a glottal stop, ejectives (p' t' k', where the larynx is the piston) and clicks ("tsk", the kiss click ʘ and the pop ǃ, where the tongue pulls a vacuum). She can trill: "brr" is a lip trill and "rrr" a rolled r, with the phonemes RR, BR and RU (uvular) for direct input. Presets include Head voice, Gravel and Twang, plus Child, Tenor and Baritone bodies: tract length and pharynx proportion fitted to published vowel formants for children and men. The tract shape covers the jaw, lips, rounding, tongue tip and back, velum (nasal), rhotic bunching, throat width and tract length.
- **Speak.** Type a short English phrase, or phonemes in ARPABET or IPA (`həˈloʊ wɝld`, with ˈ ˌ for stress; the IPA set covers the trills, clicks, ejectives and ʔ too). Consonants can be palatalized ("soft", as in the Slavic languages): write ʲ in IPA (`nʲɛt`, `pʲatʲ`) or add J in ARPABET (`NJ EH1 T`). Other marks that languages use to tell words apart are kept too: aspiration (`pʰ`, `p˭`; `P^`, `P=` in ARPABET), nasalized vowels (`bɔ̃`; `AO1~`), breathy voice (`bʱ`, `a̤`; `B%`) and unreleased stops (`k̚`; `K-`). The sibilants ɕ ʑ tɕ dʑ (alveolo-palatal) and ʂ ʐ tʂ dʐ (retroflex), the glide ɥ and the plain vowels e, o and ɯ are in the IPA set. Korean text in Hangul is spoken by its own front end with the standard Korean sound rules. The planner turns words into overlapping articulator gestures with stress, durations and intonation. A gesture score shows the planned trajectories, and the current phone is highlighted while it plays. A consonant chart (place × manner, including the trills, ejectives and clicks) lights the sound being spoken; click any consonant to hear it between two vowels.
- **Sing.** Write lyrics and draw notes on a piano roll, or press **Import score** to load a melody and its lyrics from a MusicXML (`.musicxml`, `.mxl`) or MIDI file (the file is read in the page). A song can be six minutes and 2,048 notes long. Each note takes the next syllable. Lyrics can mix English, Russian and Korean. Each Hangul block is one syllable. Russian uses a first-pass letter-to-sound model with soft consonants and final devoicing. Write ё or a stress accent (го-ри́т) to mark stress explicitly. Onset consonants are placed before the beat so vowels land on it, and a lone `-` holds the previous vowel across notes. Long notes get delayed vibrato. **Cartoon** style makes her sing like an animated character: pitch scoops into every note, slides on held syllables, fall-offs at phrase ends, wide wobbly vibrato and an oversized jaw and lips. **Duet** adds a second singer with their own body and voice (Baritone, Tenor, Child, …) on a part derived from the melody (an octave below, a fifth below, or a third above in the song's key) or written out by Hermes; each singer has their own engine. **Live** turns the keyboard (on screen, computer keys or a MIDI keyboard) into the singer: each key you press sings the next syllable of the lyrics at that pitch and holds the vowel until you let go; a legato key carries the last syllable's final consonants into the next. **Yodel** style sings the high notes in falsetto and the low ones in chest voice, snapping between them. **Examples → Silly song** loads an original scat demo that works each part of the mouth in turn. With **Stage** on, sung syllables pop out of her mouth and float away, music notes puff out on held notes, her head bobs on the beat and lifts on high notes, and a karaoke line follows the song.
- **Beat.** Beatbox pads that sound the moment they are pressed, and a 16-step sequencer that also accepts 32-step patterns. One mouth plays one sound per step: kick (an ejective p′, the larynx as the piston), snare (pf), closed and open hats (ts), a click (the tongue's vacuum), a lip-trill bass and a hum. Presets, tempo and loop; Hermes can write patterns too. Lyrics can also contain bracketed phonemes such as `[T+S]`, sung as written.
- **Bestiary.** Animal calls from physical sources. A songbird sings through a syrinx whose two sides can hold different notes, a short trachea and a beak that opens wider for higher notes. An elephant trumpets with lips buzzing into a two-metre trunk that loads the buzz like a brass instrument. A seal barks and an alligator bellows through the same kind of airway as ours, longer and growling. (A real bellow goes lower than this voice can.)
- **Watch it work.** Inside the cutaway, the airway lights up with the sound energy the engine computes in each section, and air particles drift from the vocal folds to the lips at the modeled airflow. Seal the airway with the tongue tip, the back of the tongue or the lips and the air stops at the seal, the sound in front of it dies, and the voice falls silent. Lower the velum and the air and sound leave through the nose instead. A readout names the sound being made (nearest vowel, or the sealed or turbulent place for consonants) next to lip, narrowest and nasal-port areas in cm². A top-down view of the vocal folds, slowed 100×, opens and closes with the modeled glottal pulse.
- **See it.** The cutaway shows the modeled mouth, tongue, throat and nasal path. The airway panel draws the area function the engine is using, the spectrum overlays the measured output on the modeled tract resonances (F1–F4), and the waveform and glottal-pulse panels show the output and the LF pulse. Panels are labeled *measured* or *model*.
- **Shape the output.** The recording chain includes microphone distance (close adds the proximity bass, far is thinner, duller and roomier), a three-band EQ, a compressor and drive. At neutral settings it is bypassed and the voice is untouched; the default voice uses a +3 dB lift at 1.6 kHz, fitted to real speakers.
- **Keep it.** Projects save with each conversation. Voice presets save per plugin. Projects can be saved to and opened from a folder you grant, and WAV export (48 kHz stereo) uses the same engine.

## Ask Hermes

The agent tools take structured instructions. The engine does all timing and synthesis.

| Tool | Does |
|---|---|
| `voice_lab_get` | Current voice, shape, phrase and song, plus parameter ranges, presets and vowels |
| `voice_lab_set_voice` | Change the voice (e.g. `{"breath": 0.6, "tenseness": 0.3}`), apply a preset, hold a vowel (`"vowel": "UW"`), optionally render a preview |
| `voice_lab_perform` | Speak a phrase, or sing a melody (`"melody": "E4:0.5 G4:0.5 A4:1 r:0.5 C5:2"`, `"lyrics": "o-pen the light"`) and return a WAV |
| `voice_lab_render` | Render the project, or a variation with temporary overrides, to WAV |
| `voice_lab_jam` | Sing an answer to the phrase the user just played (`"melody"`, optional `"lyrics"`); she sings it at once and you can keep the matched exchange |

Calls are scoped to the active conversation, so edits appear in that conversation's Voice Lab, where a toast offers to play them. Renders come back as normal Hermes media. Desktop shows the waveform in an audio card. Select the example below to hear the line.

[![Desktop audio card showing the waveform for “Hello there. Can you hear the rain?”](docs/media/voice-lab-chat-card.png)](docs/media/rain.wav)

**Jam with Hermes.** Press **Jam with Hermes** above the keyboard, play a short phrase (on the keys, computer keys or MIDI, singing lyrics with **Live** or not) and pause. Voice Lab writes the phrase down on a sixteenth-note grid at the song's tempo and sends it to the conversation as your turn (`🎹 Jam · I played C4:0.5 E4:1 r:0.5 G4:2 at 96 bpm. Your turn.`). The agent answers with `voice_lab_jam`, and she sings its answer straight away, with the words on the karaoke line. You trade phrases back and forth, and you can type to the agent in between ("bluesier", "answer in a minor key"). With a fast model the answer starts about 4–8 s after you stop playing. **Again** replays the last answer. Choose an exchange and press **Keep this take** to save both parts with their notes, rests, lyrics, tempos and voices. In **Sing**, switch between **Your call** and **Hermes’s reply** to edit either part. **Play take** and **Export WAV** perform the whole exchange. The main song stays available in the **Score** menu.

![Jam with Hermes showing an example sung reply, the keyboard and the Keep this take button](docs/media/voice-lab-jam.png)

**Direct a word.** In Sing, select a lyric on the piano roll or use **Direct word**. **Swell** builds through the longest vowel, **Slide in** approaches the first vowel from below, and **Vibrato** sets when vibrato enters. Repeated words have separate entries. **Undo direction** reverses the last edit. Hermes can do the same with `voice_lab_perform`, for example `{"mode":"sing","directions":[{"word":"stay","occurrence":2,"vibratoAt":0.5}]}`. A jam reply returns a turn ID. Pass it as `keep_turn` while Voice Lab is open to save and direct the exchange in one call.

In Hermes builds with Tool Search, these plugin tools are discovered through `tool_search`/`tool_call` like other plugin tools.

**Read-aloud (optional).** The plugin registers a `voice-lab` TTS provider. Set `tts.provider: voice-lab` in a profile's `config.yaml` to hear replies in the character voice; voices are the presets (`signature`, `warm`, `bright`, `airy`, `lyric`, `alto`). It is English only and clearly less natural than neural TTS, so it is opt-in.

## Build from source

```bash
npm ci
rustup target add wasm32-unknown-unknown    # Rust 1.98, pinned in rust-toolchain.toml
node scripts/build-engine.mjs              # engine → plugin/runtime/voice_lab_engine.wasm
npm run build                              # plugin/runtime/render.mjs + plugin/desktop/plugin.js
npm test && npm run test:engine && npm run typecheck   # BLESS=1 npm test re-blesses the golden renders after a deliberate sound change
python -m pytest tests/test_plugin.py      # agent tools, speech provider and dashboard routes; needs Hermes 1.1+ in the environment
npm run build:offline                      # release/voice-lab.html
npx playwright install chromium            # once for browser tests
npm run test:browser                       # test the offline instrument in Chromium
npm run package                            # release/hermes-voice-lab-<ver>.tar.gz (optional)
HERMES_HOME=/path/to/test-home node scripts/install-dev.mjs   # copy plugin/ into a test profile
```

`node scripts/render-video.mjs --out show.mp4` renders a 1920×1080 performance video of the lounge set (`src/core/show.ts`) (needs ffmpeg and a Playwright Chromium; development tool, not shipped). `npm run dev` starts the standalone web page locally, and `npm run build:web` builds it as a static site in `.preview/site` (what the **Web demo** workflow publishes). The web page does not prove Hermes compatibility. `npm run calibrate` refits the vowel targets (see `docs/architecture.md`). Offline render example:

```bash
node plugin/runtime/render.mjs --text "Good morning." --voice warm --output /tmp/hello.wav
node plugin/runtime/render.mjs --score song.musicxml --part P1 --output /tmp/song.wav
```

## How it works

The airway is simulated as a lossy acoustic transmission line in the time domain: 44 oral sections and a 30-section nasal branch carry the airflow from the lungs and the sound together. The glottis is an orifice whose area opens and closes, so the flow pulse, source–tract interaction and devoicing behind a closure follow from the physics. Turbulence noise is driven by the Reynolds number of the actual flow, at the constriction, at the teeth for sibilants and at the glottis. Bursts happen because air compresses behind a closure and escapes when it opens. Yielding walls, frequency-dependent wall losses, lossy nasal passages and lip and nostril radiation set the bandwidths. Behind a voiced stop the walls give way, so the folds keep humming through the closure and the skin radiates it. Tract length is continuous, set by the time step. Articulators move with critically damped dynamics, so live playback, the Desktop export and agent renders all follow the same sample-accurate score. On a 30-sentence Whisper test the speech went from 49% to 31% word errors with this engine and the planner fixes that came with it. Since then the voice has also been tuned toward real voices, one measured step at a time: speakers from the TSP speech database and a singer from the Children's Song Dataset (research use only; see `docs/validation.md`). Details: [docs/architecture.md](docs/architecture.md). Test coverage and host verification: [docs/validation.md](docs/validation.md).

## Limits

- English, and a first Korean. English pronunciation comes from the CMU dictionary plus fallback letter-to-sound rules; unknown words are flagged as guessed. ARPABET or IPA input gives exact control and reaches the sounds of other languages. Korean is rough: on ten phrases Whisper gets 38% of the characters wrong from her and 3% from the macOS Korean voice, and no Korean speaker has checked it. ㅅ and ㅆ sound the same.
- Nasalized vowels lower the velum, but a recognizer does not yet hear the difference (French pairs such as beau/bon: 5 of 10 told apart, against 10 of 10 for the macOS French voice).
- Score import skips D.C., D.S. and coda jumps and ignores tempo changes after the first. Sing imports one melody. Clip studio can import up to three pitched parts.
- The voice has a synthetic timbre. Fast clusters and high sung vowels can make lyrics harder to follow. The [speech and singing benchmarks](docs/validation.md) cover earlier engines. The 0.8.0 listening examples and regression tests do not establish a new word error rate or a listener preference.
- The area-function geometry is a compact original parametric model, not measured anatomy. The cutaway is a stylized view of the modeled articulators.
- MIDI input uses the Web MIDI API. Hermes Desktop's permission policy currently refuses it (the MIDI button says so), so it works only where the host grants MIDI access; it was not tested with a physical device.

## Credits

The voice engine's approach and the demo act's format were inspired by Jameson Hodge's [chimera-vocal-synth](https://github.com/jamesondh/chimera-vocal-synth) (MIT). No code was copied; [NOTICE.md](NOTICE.md) says exactly what came from it. It also covers the dictionary license, character attribution and scientific sources.
