# Suno v6: Technical Prompt Engineering Handbook

**A research-informed, operational guide to specifying, generating, evaluating, and refining AI-generated music**

- Edition: 1.0
- Documentation checked: 2026-12-09
- Platform scope: Suno v6, v6-mini, v6-wild; web Create, applicable editing workflows and Studio
- Language: technical English
- Intended audience: musicians, producers, composers, sound designers, educators, and developers building prompt-generation assistants
- Status: independently authored synthesis; not an official Suno specification or a report of newly conducted listening experiments

---

## Abstract

A Suno prompt is a conditioning signal for a generative music system, not a deterministic composition program. The objective of prompt engineering is therefore to increase the probability that generated audio satisfies a defined musical specification, while preserving musical coherence and minimizing the number of rejected generations. This handbook presents a structured vocabulary for musical intent, field-specific prompt construction, techniques for controlling arrangement and performance, reference-conditioned generation, an experimental evaluation protocol, and reusable prompt templates. It separates documented product functionality from music-theoretical principles, engineering heuristics, and unverified prompt conventions. Where exact musical or audio-engineering constraints are essential, it recommends structured musical inputs and editing rather than relying exclusively on natural language.

## Contents

1. [Evidence and scope](#1-evidence-and-scope)
2. [A probabilistic model of prompt control](#2-a-probabilistic-model-of-prompt-control)
3. [Choosing a Suno model and workflow](#3-choosing-a-suno-model-and-workflow)
4. [The musical specification](#4-the-musical-specification)
5. [Constructing the style prompt](#5-constructing-the-style-prompt)
6. [Musical control dimensions and vocabulary](#6-musical-control-dimensions-and-vocabulary)
7. [Lyrics, prosody and pronunciation](#7-lyrics-prosody-and-pronunciation)
8. [Arrangement and section annotations](#8-arrangement-and-section-annotations)
9. [Negative conditioning and creative controls](#9-negative-conditioning-and-creative-controls)
10. [References, audio, MIDI and editing](#10-references-audio-midi-and-editing)
11. [Complete prompt recipes](#11-complete-prompt-recipes)
12. [Troubleshooting and targeted iteration](#12-troubleshooting-and-targeted-iteration)
13. [Scientific testing and quantitative evaluation](#13-scientific-testing-and-quantitative-evaluation)
14. [A specification for an automated prompt-writing assistant](#14-a-specification-for-an-automated-prompt-writing-assistant)
15. [Unsupported claims and common misconceptions](#15-unsupported-claims-and-common-misconceptions)
16. [Rights, publication and responsible use](#16-rights-publication-and-responsible-use)
17. [Operational checklists](#17-operational-checklists)
18. [References](#18-references)

---

# 1. Evidence and scope

## 1.1 Evidence classification

This handbook uses the following classifications. They are not statistical confidence levels.

| Label | Meaning | Example |
|---|---|---|
| **D — Documented** | A behavior, feature or interface is described in official Suno documentation. | Custom mode accepts supplied lyrics. |
| **M — Musicological** | A term or relationship follows established music theory, production practice or acoustics. | In 4/4, a quarter-note pulse of 120 BPM implies 2 seconds per bar. |
| **H — Heuristic** | A reasonable engineering practice that may improve controllability; it is not an experimentally established universal Suno rule. | Put the principal genre and rhythmic identity near the start of a style description. |
| **E — Empirical research** | A finding or methodology reported in an external study, within its stated population and model scope. | A human-computer interaction study found limitations in specifying temporal musical details through prompts. |
| **U — Unverified** | A claimed platform behavior without sufficient public validation. Do not present it as an official control. | A tag such as `(guitar:1.7)` allegedly applies an exact numerical weight. |

The most important distinction is between a **documented input** and a **guaranteed output**. Suno documents the use of instrumental descriptions, structural labels, and negative descriptions. That does not establish that each token has a fixed effect, that musical constraints are always obeyed, or that the audio is generated from a formally parsed score.

## 1.2 What is known about v6

Suno introduced v6 on September 9, 2026. Its published materials describe improved handling of genre, instrumentation, voices, mood, song structure, and reference-based workflows. The family comprises three variants, and Suno's current FAQ states that pre-v6 models have been retired for new generations. Existing older songs can still be used in applicable editing workflows. [D1–D3]

These are product descriptions, not independent measurements of adherence. Public documentation consulted for this handbook does not provide a complete internal architecture, a token-to-music attention map, a formal prompt grammar, a reproducible random-seed interface, or a calibrated probability table showing how reliably individual directives are followed.

## 1.3 What research can establish

- A 2025 CHI study compared prompt-based, preset-based and motif-based commercial music AI interaction using 17 participants with different levels of expertise. It reports benefits for accessible creation while identifying limitations in the communication of detailed musical and temporal intentions through language alone. [R1]
- A large-scale analysis of Suno and Udio material from 2024 examines user prompts, tags, lyrics and their patterns. It is useful for understanding user behavior, not for estimating the causal effectiveness of every tag in v6. [R2]
- A 2025 study on Suno in music education reports 120 generated samples organized around genre, instrumentation, emotion, tempo and technique. Its design motivates decomposing musical intent into testable variables. It is not a v6 benchmark. [R3]
- Research on emotional text/audio alignment provides a framework for evaluating intended versus perceived valence and arousal. [R4]
- A 2026 study generated 80 Suno V3 orchestral candidates and screened them down to 16 stimuli. The selection process illustrates why listening validation matters. Its results must not be interpreted as an unselected success rate or generalized to the current model. [R5]
- MusicLM and MusicGen demonstrate text-conditioned music generation in other architectures. Their published methods help explain general problems of conditioning and evaluation, but should not be attributed to Suno's private implementation. [R6–R7]

**No new Suno generations were produced or scored for this handbook.** All sample prompts are original worked examples, not validated output guarantees. The literature review is targeted, not a systematic review or meta-analysis.

# 2. A probabilistic model of prompt control

## 2.1 Conceptual conditioning model

Represent a generation as:

```text
Y ~ P(Y | S, L, N, C, R, M, W)

Y = generated audio
S = positive style/instruction text
L = supplied lyrics and structural cues
N = negative/exclusion descriptions
C = user-visible creative controls
R = reference material (audio, MIDI, other supported inputs)
M = selected model variant
W = workflow and relevant product/account context
```

This is a conceptual input/output abstraction, not a claim about Suno's internal network. A repeated request can produce different songs, and two changes that appear independent in language can interact musically. A genre label may affect tempo, voice type, drum patterns, structure, instrumentation, and mixing simultaneously.

## 2.2 The objective function

Let the desired recording be defined by criteria `c1...ck`, with user-assigned weights `w1...wk`. Instead of asking whether a song sounds good in the abstract, evaluate:

```text
Adherence(Y) = sum(w_i * score_i(Y)) / sum(w_i)
```

Use hard acceptance gates separately. If a piece must be instrumental, an excellent track with a sung phrase can still fail. Musical quality, fidelity, and adherence are distinct objectives. A polished pop recording can be a poor result for a sparse ambient brief.

The practical objective is not to maximize prompt length. It is to maximize the probability of **useful, coherent audio that meets the brief** under a time and credit budget.

## 2.3 Control hierarchy

Use the most direct available representation of the requirement.

| Requirement | First approach | If precision matters |
|---|---|---|
| General musical identity | Style / natural-language description | Compare alternative descriptors and references |
| Exact lyric wording | Custom lyrics | Transcribe, compare, and edit errors |
| No vocals | Instrumental setting where available, explicit style, exclusions | Listen throughout; remove or replace contaminated material |
| Specific instrument role | Instrument + performance + section | Generate a part separately or use a stem-based workflow |
| Desired tempo or key | Text target | Measure; use MIDI, project grid, retiming or transposition |
| Exact melody or rhythm | Audio/MIDI guide | Preserve original MIDI or edit and verify every note |
| Exact duration, bar count or hit point | Section description / approximate target | Timeline editing, crop, arrangement or DAW |
| Exact loudness, peak or EQ | Describe perceptual result | Measure and process actual audio |
| Consistent voice across songs | Supported Voice/custom model if authorized | Compare and edit takes; do not assume identical performance |

The appropriate tool is the one that expresses the constraint with the least ambiguity. A musical sequence is often better represented by notes than by words.

## 2.4 Semantic ambiguity, learned associations and interactions

A word such as `dark` may refer to lyrical content, harmonic mode, spectral balance, vocal attitude, or all of these. A better brief disambiguates the intended axes:

```text
Minor-key suspense, low-register cello ostinato, subdued percussion,
muted high frequencies, close and emotionally restrained vocal.
```

The goal is not to remove every possible ambiguity; it is to remove ambiguities that would produce unacceptable alternatives.

Use observable outcomes rather than abstract quality judgments. `Dry, centered, single lead vocal with audible consonants` specifies more than `professional vocal`. `A syncopated electric bass with space between notes` specifies more than `amazing groove`.

# 3. Choosing a Suno model and workflow

## 3.1 Model selection (D)

| Model | Documented positioning | Recommended use (H) |
|---|---|---|
| v6 | Main paid model, emphasizes broad expressive capability and control | Start here when a defined brief matters and access permits |
| v6-wild | More exploratory paid model, increased stylistic unpredictability | Concept discovery, unusual hybrids, and alternatives; refine afterward |
| v6-mini | Lightweight model available across plans | Fast sketches and inexpensive exploration; validate on final model |

All three are documented as supporting generations of up to eight minutes. That is a capacity limit, not a guaranteed requested duration. [D2] Model variants, account entitlements and available controls may change. Verify the selected interface before launching an experiment.

## 3.2 Simple vs. Custom

**Simple mode** is useful for prose-like instructions, high-level creative briefs and multimodal reference workflows. v6 supports combining references and asking for a transformation in plain language. [D3]

```text
Create a restrained, modern chamber-folk song about returning to an
empty seaside town. The first half should feature close piano and
intimate vocals; introduce a bowed cello counterline in the final
chorus. Keep the rhythm unhurried and end on a resolved acoustic chord.
```

**Custom mode** is usually preferable when the words of the song are fixed or when it is helpful to separate global musical direction from section-level lyrics and available advanced controls. The style field should describe the recording; the lyrics field should contain the words to perform, plus restrained structural cues. [D4–D6]

| Interface input | Put here | Avoid |
|---|---|---|
| Style / style description | Genre, era, groove, target tempo, sound sources, vocal character, arrangement, production | Entire essays, irrelevant context, conflicting alternatives |
| Lyrics | Actual words, section labels, sparing performance cues | Technical manuals, reasoning, verbose production instructions |
| Exclude | Specific unwanted instruments, vocal styles or stylistic elements | Positive requirements, long lists of unrelated genres |
| Vocal Gender (when shown) | Select the applicable voice option | Assuming it fixes range, timbre, singer identity or duet roles |
| Instrumental (when shown) | Select if no sung/spoken performance is wanted | Assuming it guarantees silence from all voice-like textures |
| Title | Project identification or song title | Treating it as a documented weighting mechanism |
| References | Authorized musical material or creative context | Ambiguous mixtures without source-role instructions |

The interface may include controls that differ by mode or version. Older screenshots and community recipes should not be treated as current UI specifications.

## 3.3 Versioning and context control

When comparing outputs, record model variant, mode, date, exact input text, any automatically expanded style description, slider settings, reference files, and editing operation. Keep the same personalization settings where possible. If a style assistant rewrites a prompt, save the **actual submitted text**, not only the source description. A model update can invalidate an earlier result even if the prompt remains unchanged.

# 4. The musical specification

## 4.1 Define the brief before writing the prompt

A user often starts with a conceptual goal: `a mysterious soundtrack for a video`. Translate this into a specification with five layers:

1. **Identity:** the musical tradition, period, aesthetic or functional context.
2. **Composition:** tempo, meter, tonal language, motif, phrase and form.
3. **Performance:** instrumentation, vocal behavior, articulation and groove.
4. **Arrangement:** the relative roles and changes across time.
5. **Production:** acoustic space, processing, stereo image, density and sonic finish.

A specification also contains constraints and evaluation criteria. This prevents unimportant aesthetic choices from overriding the essential requirement.

## 4.2 Priorities: must / should / may / must not

| Priority | Example | Prompt handling |
|---|---|---|
| MUST | Instrumental, no intelligible speech | Use dedicated control, positive instruction and evaluation gate |
| SHOULD | Around 88 BPM, calm, acoustic textures | Style description and measurable scoring |
| MAY | Piano or soft mallet instrument | Let model choose or deliberately generate two variants |
| MUST NOT | Epic brass, EDM drops | Focused exclusion list and positive alternative |

A requirement marked MUST is a user requirement, not a promise that the model can enforce it. If exact adherence cannot be verified from audio, report it as unconfirmed.

## 4.3 Technical planning schema

Use this as a human-readable pre-generation specification. It is **not** a Suno API payload, and its keys are not special Suno syntax.

```yaml
project: night_train
purpose: instrumental background for reflective narration
model_preference: v6
workflow: custom
must:
  - instrumental only
  - unobtrusive midrange under spoken narration
should:
  - restrained chamber-electronic hybrid
  - stable quarter-note pulse near 76 BPM
  - minor-modal ambiguity
may:
  - subtle cello harmonic textures
must_not:
  - spoken or sung vocals
  - cinematic impacts
  - pronounced lead melody during narration
music:
  genre: minimalist ambient chamber music
  meter: 4/4
  tempo_bpm: 76
  tempo_tolerance_bpm: 5
  harmony: slowly changing minor-mode harmony
  motif: small descending piano figure
  groove: soft straight pulse
arrangement:
  intro: isolated felt piano
  development: quiet cello and warm pad enter
  ending: instruments thin out; soft resolved ending
production:
  space: short room ambience
  density: sparse
  dynamics: stable, restrained
  stereo: moderate width, clear center
acceptance:
  - no audible human voice anywhere
  - no sudden peaks distracting from narration
  - pulse remains within target tolerance after manual verification
```

Before generating, identify contradictions. For instance, `solo piano` and `full orchestra throughout` are incompatible if assigned to the same section. `Dry vocal in a large cathedral` can be made coherent by applying the short room to the lead and long reverb to the background ensemble.

# 5. Constructing the style prompt

## 5.1 A practical prompt architecture

The following order is a recommended authoring convention (H), not a verified attention-priority rule:

```text
[Primary genre / subgenre / era]
+ [Tempo, meter, subdivision, rhythmic feel]
+ [Harmonic and melodic language]
+ [Instrumentation and musical roles]
+ [Vocal character and delivery, or instrumental identity]
+ [Emotional character and energy trajectory]
+ [Section contrast and development]
+ [Production and mix aesthetics]
+ [Ending, if important]
```

Only include dimensions that matter. A four-line style description is often sufficient when the musical target is well defined. If the goal is tightly specified, additional nonredundant detail can be valuable. There is no established universal optimal word count or comma count.

## 5.2 Three levels of specificity

**Level A: broad discovery**

```text
Intimate acoustic indie folk, wistful and warm, fingerpicked guitar,
soft expressive vocals.
```

**Level B: production brief**

```text
Intimate acoustic indie folk, around 82 BPM, gently flowing 4/4.
Fingerpicked steel-string guitar provides the pulse; felt piano adds
sparse answers. Close, low-register female lead, syllabic phrasing,
restrained vibrato. Sparse verses grow into a warm chorus with cello
and quiet harmonies. Natural room sound and a soft acoustic ending.
```

**Level C: specification with testable requirements**

```text
Acoustic chamber folk, target 82 BPM, straight-eighth 4/4, stable pulse.
Minor-inflected verse harmony, chorus opens into a brighter relative
major color. Fingerpicked steel-string guitar is the main accompaniment;
felt piano answers in phrase gaps. Single close low-register female lead,
clear consonants, mostly one note per syllable. Verse stays sparse;
cello and two quiet backing harmonies enter in chorus. Organic room
ambience, moderate stereo width, restrained dynamics, resolved ending.
```

Level C is not automatically superior. Compare them using the same lyrics, model and settings. A precise but overloaded brief may produce less coherent output than a smaller set of strongly compatible constraints.

## 5.3 Comma-separated tags vs. prose

Both styles can express musical information. Suno documents natural-language interaction and style descriptions, including genre and production vocabulary [D1, D3, D7]. No public v6 specification establishes that tags are categorically superior to grammatical sentences.

```text
Tag-oriented:
neo-soul, 90 BPM, swung sixteenths, Rhodes, syncopated bass,
close alto lead, sparse verse, lush chorus, warm analog texture

Relational prose:
Neo-soul at around 90 BPM with a relaxed swung-sixteenth pocket.
Rhodes supplies the harmony, the bass answers the vocal, and the
chorus adds layered backing harmonies without increasing the tempo.
```

Use compact terms for identity. Use relational prose for section changes, foreground/background roles and what should remain invariant. Do not add every adjective from a thesaurus. `Warm`, `soft`, `gentle`, `mellow` and `smooth` may all communicate similar cues while obscuring the more relevant distinction: which instrument, register or production treatment creates the desired warmth?

## 5.4 Precision through operational wording

| Vague instruction | More operational alternative |
|---|---|
| Make it emotional | Restrained, melancholy verse; hopeful, higher-register chorus with sustained vocal notes |
| Make it energetic | Brisk 132 BPM target, continuous eighth-note bass, prominent snare backbeat |
| Make it expensive | Clear centered lead, controlled bass, separated instruments, smooth highs |
| Sound human | Slightly loose live drum timing, audible guitar articulation, natural breaths |
| More cinematic | Gradual string-layer entrance, low sustained tension, broad hall ambience, controlled climax |
| Less AI-sounding | Stable vocal timbre, intelligible diction, coherent rhythmic phrasing, clean transitions |
| Sad but not depressing | Low arousal, wistful minor color, gentle major resolutions, soft dynamics |
| Make the chorus bigger | Add vocal doubles, wider guitars and fuller drums at chorus; retain tempo and key |

There is no known magic word that ensures artistic excellence. The better replacement is a description of the perceptible change.

# 6. Musical control dimensions and vocabulary

The following tables combine standard musical and production terminology (M) with suggested ways to express it in Suno (H). They are a descriptive lexicon, not a list of registered control tokens. Suno's official glossary offers additional examples of these categories. [D7]

## 6.1 Genre, subgenre and historical aesthetics

Specify a principal genre, then meaningful modifiers. Genre labels are multivariate: they imply characteristic rhythms, instrumental palettes and production practices. An era can guide the expected aesthetic, but `1970s` alone is underspecified.

| Genre direction | Typical useful accompanying description |
|---|---|
| Indie folk | Fingerpicked acoustic guitar, close natural vocals, organic room tone |
| Chamber pop | String counterlines, orchestral colors, intimate pop song structure |
| Synth-pop | Sequenced synth bass, drum-machine backbeat, melodic chorus |
| Dream pop | Airy sustained textures, shimmering guitars, soft vocal delivery |
| Post-punk | Repetitive melodic bass, angular guitars, dry insistent drums |
| Neo-soul | Extended chord colors, elastic syncopation, electric piano, expressive phrasing |
| Funk | Tight interlocking syncopated guitar and bass, drum pocket |
| Jazz ballad | Extended harmony, upright bass, restrained brushed kit |
| Bossa nova | Syncopated nylon-string guitar, understated percussion, relaxed melodic line |
| Dub | Bass-forward arrangement, selective delay throws, spacious instrumental gaps |
| Boom bap | Sample-like harmonic loop, kick/snare emphasis, rhythmic rap flow |
| Minimal techno | Repetitive four-on-floor pulse, gradual timbral evolution, restrained harmonic change |
| Drum and bass | Fast breakbeat subdivisions, prominent bass and rhythmic propulsion |
| Chamber classical | Small ensemble, acoustic articulation, thematic development |
| Ambient | Slowly changing textures, low event density, atmosphere over groove |
| Cinematic underscore | Timbral and dynamic narrative, restrained foreground motif, evolving orchestration |

These descriptors are typical possibilities, not definitions that exhaust the musical traditions. Cultural or hybrid styles should be described with care. If a genre carries associations you do not want, specify the intended subset rather than piling contradictory genre names together.

**Fusion:** assign distinct functions to the sources.

```text
Trip-hop rhythmic foundation with a downtempo breakbeat and sub-bass;
chamber-jazz harmony on Rhodes; sparse bowed cello counterlines.
Keep the overall pacing and form rooted in trip-hop.
```

A prompt such as `jazz, metal, techno, country, classical` does not communicate which influence governs rhythm, harmony or sound. It may be appropriate for exploration, but it is a weak specification for a particular hybrid.

## 6.2 Tempo and rhythmic pulse

BPM measures beats per minute. It does not specify subdivisions, note density, perceived intensity, or the drum pattern. State the beat unit if ambiguity matters, especially for compound meters.

```text
Target 96 quarter-note BPM, straight 4/4, stable tempo throughout,
light eighth-note motion and a relaxed snare backbeat.
```

| Term | Meaning / useful intent | Prompt phrase |
|---|---|---|
| Largo / adagio | Broad / slow motion, context-dependent | Very slow, unhurried sustained phrases |
| Andante | Moderate walking motion | Relaxed walking pulse around 84 BPM |
| Allegro | Lively, relatively fast | Brisk, articulated eighth notes, 138 BPM target |
| Rubato | Expressive flexible timing | Freely breathing solo piano, elastic phrase timing |
| Half-time feel | Accents suggest a slower underlying pulse | 140 BPM framework with a half-time snare feel |
| Double-time feel | Subdivision suggests faster motion | Maintain tempo; double rhythmic activity in chorus |
| Steady tempo | No intended accelerando or ritardando | Stable pulse from intro to outro |

Half-time is not necessarily a tempo change. A 140 BPM production may feel like 70 BPM. Beat trackers can likewise return half/double estimates. If the desired outcome is locked to 96 BPM, measure after generation, then retime or use a reference and grid. Do not assume that entering a number sets a DAW clock.

## 6.3 Meter, subdivision and groove

| Meter / feel | Description and prompt example |
|---|---|
| 4/4 | Four quarter-note beats per bar; `straight 4/4, snare on 2 and 4` |
| 3/4 | Three quarter-note beats; `gentle waltz, bass on beat 1` |
| 6/8 | Two main dotted-quarter beats, each split in three; `rolling compound duple, dotted-quarter pulse near 60 BPM` |
| 12/8 | Four compound beats; `slow 12/8 blues shuffle` |
| 5/4 | Asymmetric meter; `5/4 grouped 3+2, recurring five-beat ostinato` |
| 7/8 | Seven eighth-note units; `2+2+3 accent grouping, repeated through verse` |
| Straight eighths | Even subdivisions |
| Swing | Unequal subdivisions with style- and tempo-dependent timing |
| Shuffle | Typically a more explicit triplet-derived long-short feel |
| Syncopation | Emphasis on unexpected or weak metrical positions |
| Four-on-the-floor | Kick on all four quarter-note beats in 4/4 |
| Backbeat | Common emphasis on beats 2 and 4 in 4/4 |
| Polyrhythm | Simultaneous contrasting rhythmic groupings, e.g. 3 against 2 |
| Cross-rhythm | Rhythmic pattern whose accents conflict with the prevailing grouping |
| Laid-back pocket | Slightly behind-the-beat or relaxed performance feel |

For compound time, do not confuse the eighth-note tempo with the dotted-quarter beat. If the brief says `6/8 at 72 BPM`, explicitly state whether 72 refers to the main dotted-quarter pulse. For odd meter, give accent grouping and ask that a recurring motif reinforce it. Exact irregular meter and polyrhythmic relationships require verification and are good candidates for MIDI/audio guidance.

## 6.4 Harmony and tonality

Distinguish tonal center, mode, chord progression, harmonic rhythm and voicing.

| Dimension | Possible descriptions |
|---|---|
| Tonal center | D minor, E-flat major, tonal center around A |
| Mode | Ionian, Aeolian, Dorian, Mixolydian, Phrygian, Lydian, Locrian |
| Harmonic complexity | Diatonic triads, seventh chords, extended jazz harmony, chromatic mediants |
| Harmonic rhythm | One chord per bar, slow two-bar chord changes, static pedal point |
| Voicing | Open fifths, close-position jazz chords, wide-spaced strings, suspended sonorities |
| Functional behavior | Strong dominant-tonic cadence, unresolved modal loop, plagal resolution |
| Transformation | Relative major chorus, chromatic transition, final semitone modulation |

```text
D Dorian tonal color, sustained D pedal, minor tonic harmony with
characteristic B-natural color; avoid a strongly functional dominant
cadence. Slow harmonic changes leave room for the melody.
```

Dorian differs from natural minor by its raised sixth scale degree. In D Dorian that pitch is B natural rather than B-flat. Naming the distinguishing musical feature makes the intention clearer; it does not guarantee that the model will perform it.

Chord example:

```text
A minor, repeating Am–F–C–G, approximately one chord per 4/4 bar.
Keep the verse progression stable and use a more suspended voicing
in the chorus.
```

Exact chords, inversions, voicing, modal pitch usage and modulations are testable compositional constraints. A text prompt should not be considered proof of adherence. Use a MIDI sketch or manually supplied harmonic accompaniment where the exact progression is essential.

### Harmonic vocabulary for emotional direction

- Major/minor: common tonal categories; neither has a universal fixed emotion.
- Suspended chords: unresolved or open harmonic color.
- Add9 / maj7: possible spacious or gentle harmonic color, context dependent.
- Dissonance: harmonic tension or roughness; its effect depends on register and texture.
- Pedal point: a sustained/repeated tone under changing harmony.
- Modal interchange: borrowing chord material from a parallel mode.
- Chromaticism: use of pitches outside a prevailing diatonic collection.
- Ostinato: repeated rhythmic or melodic pattern; may also reinforce harmony.

## 6.5 Melody, motif and phrasing

Specify contour, range, density and recurrence independently.

| Target | Description |
|---|---|
| Narrow-range verse | Mostly stepwise motion within a small comfortable register |
| Memorable chorus | Short recurring hook, clear contour, sustained phrase ending |
| Instrumental theme | A three- or four-note recurring motif, developed gradually |
| Call-and-response | Lead phrase answered by a different instrument in the gaps |
| Legato line | Connected notes, smooth transitions |
| Staccato figure | Short detached attacks |
| Melismatic line | Multiple notes on one syllable |
| Syllabic line | Mostly one note per syllable |
| Countermelody | Independent supporting melodic line, not simply doubling the lead |
| Development | Repeat a motif with altered rhythm, register or orchestration |

A conceptual description such as `ascending four-note hook` guides the character without specifying actual pitches. If you require C–D–E–G with an exact rhythm, use MIDI or audio. A prompt can still guide instrument, expression and arrangement of that melody.

## 6.6 Instrumentation: name, sound, role and behavior

A list of instrument names does not define an arrangement. Each significant instrument can be specified as:

```text
Instrument + sound source / register + articulation + musical role
+ section presence + relative prominence
```

| Instrument family | Useful differentiators |
|---|---|
| Acoustic guitar | Steel-string vs. nylon-string, fingerpicked vs. strummed, open chords, muted attacks |
| Electric guitar | Clean vs. overdriven, palm mute, tremolo, picked arpeggio, sustained feedback |
| Piano | Felted upright, bright grand, dry staccato, broken chords, sparse voicings |
| Electric piano | Rhodes-like tine sound, Wurlitzer-like reed bite, soft chord comping |
| Synthesizer | Analog-style saw pad, sine sub, pluck, sequenced arpeggio, evolving granular texture |
| Bass | Upright pizzicato, melodic electric bass, muted bass, sub-bass, root-note pulse |
| Drum kit | Brush swirls, tight snare, rim click, ride pattern, tom fill, room-heavy kit |
| Percussion | Shaker, tambourine, claves, conga; give timing and prominence |
| Strings | Pizzicato, arco, sul tasto, tremolo, legato, harmonics, divided ensemble |
| Brass | Muted trumpet, soft horn chords, short stabs, sustained chorale |
| Woodwind | Breath-rich flute, warm clarinet, bass clarinet low register, sax fills |
| Mallets | Vibraphone sustain, marimba ostinato, glockenspiel accents |
| Voice | Lead, backing, unison double, harmony, choir, spoken word, vocal texture |

Compare:

```text
Weak: guitar, piano, cello, drums.
Better: fingerpicked acoustic guitar carries the pulse; piano answers
in vocal gaps; cello enters in chorus with a long counterline; quiet
brushes support the chorus without dominating the acoustic texture.
```

Be explicit about relative roles: `foreground`, `supporting`, `background`, `occasional`, `only in the bridge`, `drops out`, `doubles`, `answers`. If a specific instrument is indispensable, score its presence and role separately.

## 6.7 Vocal design

Vocal identity is multidimensional. Do not collapse it into gender alone. Suno documents a vocal gender control in Custom mode and text-based gender guidance in Simple mode. [D8]

| Dimension | Useful descriptors |
|---|---|
| Register | Low, mid-register, upper register; baritone-, tenor-, alto- or soprano-like color |
| Timbre | Warm, bright, breathy, grainy, husky, resonant, clear, nasal, dark |
| Delivery | Conversational, sung, crooned, chanted, rap, whispered, declamatory |
| Articulation | Clear consonants, smooth vowel transitions, clipped syllables, sustained vowels |
| Intensity | Restrained, intimate, gradually opening, forceful, belted |
| Pitch gestures | Light vibrato, straight tone, falsetto, controlled slides, melisma |
| Mic perspective | Close, dry, room-present, distant, airy, centered |
| Arrangement | Solo lead, double-tracked chorus, unison, harmony, duet, ensemble |
| Language | Explicit sung language; pronunciation and intelligibility requirements |

```text
One low-register female lead, warm slightly grainy timbre, intimate
close-miked delivery, mostly syllabic phrases, clearly articulated
consonants and subtle phrase-end vibrato. No backing voices in verses;
quiet two-part harmonies only in the chorus.
```

`Alto` and `baritone` should be treated as approximate character/range descriptions rather than guarantees of a formally classified voice. An exact singer identity, register span or melody is not established by such words. A duet also requires verification of who sings each line; section labels and exclusion settings alone cannot guarantee assignment.

## 6.8 Emotion, energy and narrative trajectory

Separate emotion into at least two axes: **valence** (pleasant/unpleasant or positive/negative affect) and **arousal** (activation/energy). The relationship between musical features and perceived emotion is probabilistic and culturally contextual. [R4–R5, R10]

| Target | Valence / arousal tendency | Possible musical treatment |
|---|---|---|
| Peaceful | Positive / low | Soft attack, slow pulse, spacious phrasing, stable harmony |
| Wistful | Mixed / low | Restrained dynamics, minor-major ambiguity, gentle melodic descent |
| Triumphant | Positive / high | Expanding register, accented pulse, rising dynamics, fuller ensemble |
| Anxious | Negative / high | Repetitive tension, restless subdivisions, unstable harmony, dry attacks |
| Grief | Negative / low | Slow phrasing, sparse texture, low register, suspended resolutions |
| Awe | Mixed or positive / variable | Expansive space, gradual layering, broad register, sustained harmonic motion |

Do not treat these as universal rules. Fast minor music can feel exhilarating; slow major music can feel lonely. Explicitly state which aspect of the emotion is intended.

```text
Begin with quiet apprehension and low arousal. Gradually increase
rhythmic density and harmonic tension in the middle. Release into a
warm, hopeful but restrained final section rather than a heroic climax.
```

This directs an emotional trajectory through changes in musical parameters rather than requesting mutually incompatible static moods.

## 6.9 Texture, density and arrangement

Texture refers to how voices and musical layers relate. Density can change through note rate, number of layers, spectral occupancy or rhythmic activity.

| Term | Useful interpretation |
|---|---|
| Monophonic | One melodic line without independent accompaniment |
| Homophonic | Prominent melody with chordal support |
| Polyphonic | Multiple independent melodic lines |
| Sparse | Few layers, low event density, audible gaps |
| Dense | Multiple simultaneous active layers |
| Drone-based | Sustained tonal layer with slow evolution |
| Hocket-like | Alternating fragments between voices or instruments |
| Ostinato-based | Repeated pattern under evolving material |
| Stripped-back | Reduce active instrumentation and processing |
| Layered | Accumulate complementary parts; define roles to avoid masking |

To prevent excessive density, describe what should occupy the foreground and what should remain inactive. `Piano only under verse; strings enter gradually at chorus; bass and brushes stay quiet` is more informative than `minimal but huge`.

## 6.10 Production and mixing vocabulary

The language of production describes a desired **perception**, not necessarily the internal use of a specific plugin, microphone, tape machine or signal path.

| Dimension | Descriptors and intended effects |
|---|---|
| Spectral balance | Warm low mids, clear upper mids, rolled-off top, airy highs, controlled sub |
| Transients | Crisp attacks, softened drum hits, rounded piano attacks |
| Saturation | Subtle tape-like harmonic coloration, mild tube-like warmth, gritty overload |
| Distortion | Clean signal, controlled overdrive, heavily distorted guitars |
| Reverb | Dry, short room, plate-like tail, large hall, dark long decay |
| Delay | Slapback, tempo-synced echo, selective dub-style repeats |
| Stereo | Narrow center, centered vocal and bass, wide backing layers, spacious sides |
| Dynamics | Natural dynamic contrast, restrained peaks, punchy controlled drums |
| Compression | Light or heavy compression as a perceptual direction; ratio/threshold require processing |
| Noise/fidelity | Clean modern recording, dusty tape character, deliberately lo-fi texture |
| Performance setting | Intimate studio, live small-room ensemble, large concert hall |

A good production brief defines separation and perspective:

```text
Dry centered lead vocal, short natural room on piano, wider soft string
bed behind the lead, controlled low end, gentle transient character,
clean consonants, moderate natural dynamics.
```

Do not confuse loudness with musical energy. Loudness in LUFS, true peak in dBTP, stereo correlation, reverb decay in seconds and equalizer gain in dB require actual measurement or audio processing. Natural language alone is not a calibrated mastering interface. For example, `-14 LUFS-I, maximum -1 dBTP` is a delivery specification to verify after export, not a guaranteed Suno style command.

## 6.11 Duration, formal timing and transitions

At constant tempo, the nominal duration of a metrically regular section is:

```text
seconds = bars * beats_per_bar * 60 / BPM
```

In 4/4 at 120 quarter-note BPM, 8 bars last 16 seconds. In 6/8 at 60 dotted-quarter BPM, 8 bars also last 16 seconds because each bar has two main beats. Count beats using the same beat unit as BPM.

A request for a 30-second cue with two eight-bar sections at 120 BPM is internally inconsistent (32 seconds before any extra material). Resolve the brief before generating. If a precise duration is needed, generate suitable material, then edit to the required length.

Describe transitions by observable events: `drums drop out`, `one-beat pause`, `bass enters`, `rising string line`, `gradual filter opening`, `hard cut`, `crossfade-like transition`, `resolved cadence`. Exact beat or second placement is a separate editing task.

# 7. Lyrics, prosody and pronunciation

## 7.1 Separate literary meaning from musical delivery

In Custom mode, supply the intended words rather than a description of those words. A lyric field should be treated primarily as performance material. If the words must be exact, do not ask the generator to invent new lines in the same request. Use the style field for global singing technique and the lyrics area for structure and brief local cues.

Suno documents custom lyrics, song-structure labels, and natural-language lyric editing. [D4–D5] The exact interpretation of arbitrary bracketed annotations is not publicly specified.

## 7.2 Prosodic fit (M/H)

Prosody is the interaction of linguistic stress, syllable structure, phrasing and musical rhythm. A text can have excellent literary quality but awkward sung stress. When the model must fit words into music, highly irregular line lengths can encourage rushed delivery, extended notes or altered wording.

Consider the following original lyric fragment:

```text
[Verse]
The rain has left the empty street
A single light is all I see
I take the road that leads me home
And leave the rest to memory

[Chorus]
I will carry on
Through the quiet dawn
Every little light
Brings me back tonight
```

The relatively compact verse lines support a regular phrase structure, while the short chorus phrases support repetition and rhythmic contrast. Equal syllable counts are not mandatory, especially in rap, recitative or deliberately free-meter material.

### Lyric engineering checklist

- Decide whether the lyrics are fixed, editable or to be generated.
- Read the lyrics aloud and mark the natural stressed syllables.
- Align grammatical emphasis with likely phrase accents.
- Avoid accidental tongue-twisters when diction is important.
- Use line breaks at musically meaningful boundaries.
- Make repeated sections explicit if exact repetition is important.
- Choose words whose sustained vowels fit the desired phrase endings.
- Use punctuation sparingly to suggest natural breathing and phrasing.
- Check for unintended ambiguity: abbreviations, numbers, homographs, names and multilingual terms.

A line such as `I couldn't remember what you had been trying to tell me` may be difficult to deliver slowly in a compact melody. If the text is editable, shorten it. If it is fixed, request longer phrases, syllabic delivery and fewer ornamental notes.

## 7.3 Writing a chorus for controllable generation

A chorus can differ from the verse in multiple ways: harmonic movement, melodic range, lyrical repetition, texture, vocal intensity, rhythmic density and production width. For a specific contrast, name the changes.

```text
Style: Narrow-range conversational verses. Chorus repeats a short
four-line hook with a wider melodic contour, sustained vowels and
quiet unison doubling. Keep the same tempo and voice identity.
```

A big chorus does not require faster tempo, louder mastering, a key change and new instrumentation simultaneously. Identify the two or three changes that best define the desired impact.

## 7.4 Pronunciation and multilingual lyrics

Language identity and pronunciation are separate problems. Even if the output is recognizably in the requested language, it may mispronounce names, use an unintended accent or place stress on the wrong syllable.

For a song in a language other than English, keep the actual lyrics in the intended script and explicitly specify the sung language. Technical English can be used for the production description. This is a practical default, not evidence that English prompts are universally superior.

```text
Style: Modern acoustic Hebrew-language ballad, close natural lead,
clear contemporary Israeli Hebrew pronunciation, natural word stress,
mostly syllabic singing, restrained melodic ornamentation.
```

For Hebrew specifically:

- Use a consistent spelling and consider testing niqqud for ambiguous words.
- Write numbers and abbreviations as the actual words to be sung where feasible.
- If a name is consistently mispronounced, test a phonetic respelling in an isolated revision; maintain a canonical human-readable version separately.
- Ensure the text is logically ordered in the source file; right-to-left display does not imply reversing the character sequence.
- Test words containing gutturals or ambiguous unvocalized spellings with a proficient native speaker.
- Compare pronunciation and syllable stress in context, not only the automatic transcription.

Niqqud, transliteration, syllable separators, punctuation and capitalization are **experimental techniques**; the platform does not publish a phoneme control grammar establishing their exact effect. Hyphens can change interpretation or become awkward pauses. IPA notation should not be assumed to be supported. Do not submit multiple alternative pronunciations in one lyric line unless all are intended to be performed.

For code-switching:

```text
Hebrew verses and English chorus; preserve the language boundaries,
with clear natural pronunciation in each language. No translation or
extra lyrics.
```

Use section labels and exact lyrics, then verify the result. If the requirement is a precise educational narration rather than music, a speech workflow may be more appropriate than a sung generation.

## 7.5 Vocal sounds that are not lyrics

Humming, chanting, backing vocals, choir pads, ad-libs and nonlexical syllables can all appear even when the user wants no intelligible lyrics. Specify whether such sounds are acceptable.

```text
Accepts wordless human voice: Instrumental-led cinematic score with
soft wordless choir as a background texture; no intelligible speech.

Rejects all human voice: Purely instrumental score; use bowed strings
and synthesizer pads for sustained texture, with no human vocal sound.
```

These are different requirements. The second should also use instrumental settings and focused vocal exclusions where available.

# 8. Arrangement and section annotations

## 8.1 Global instructions vs. local instructions

Global instructions apply to the identity of the recording. Local instructions describe an event, section or change. Avoid declaring an instrument both globally present and absent from a section without clarifying the exception.

```text
GLOBAL STYLE:
Acoustic chamber pop, target 92 BPM, single intimate lead, piano-led
verses, cello and brushed drums introduced progressively, natural mix.

LOCAL LYRIC STRUCTURE:
[Intro]
[Verse 1]
<actual lyric lines>
[Chorus]
<actual chorus lines>
[Verse 2]
<actual lyric lines>
[Bridge]
<actual bridge lines>
[Final Chorus]
<actual chorus lines>
[Outro]
```

Placeholders must be replaced or removed before generation. Empty section labels may or may not create their own sections. The output may skip, reorder, repeat or merge them.

## 8.2 Structural vocabulary

| Label or term | Intended function | Evidence status |
|---|---|---|
| `[Verse]`, `[Chorus]`, `[Outro]` | Common song sections | Structural labeling documented; literal syntax behavior may vary |
| `[Intro]`, `[Pre-Chorus]`, `[Bridge]` | Introduction, transition, contrast | Musical terms documented; interpretation of a specific label is not guaranteed |
| `[Verse 1]`, `[Verse 2]`, `[Final Chorus]` | Identify sequence and recurrence | H, common readable convention |
| `[Instrumental Break]` | Section without sung lyrics | H; verify no added vocals |
| `[Guitar Solo]` | Instrumental foreground section | H; specify global/local role in prose too |
| `[Breakdown]`, `[Build]`, `[Drop]` | Electronic arrangement stages | M/H; style-specific structural language |
| `[Bridge - half-time, piano only]` | Local direction embedded in a label | H/U; may be ignored, misinterpreted or sung |
| `[End]`, `[Fade Out]` | Proposed closing cues | H/U; not deterministic stop commands |

Suno's lyrics editor supports structural labeling [D5], and its music glossary describes many song-form concepts [D7]. This is not evidence that every bracketed phrase is a reserved parser instruction. Prefer short, conventional labels and keep detailed production guidance in the style field or in a dedicated editing request.

## 8.3 Arrangement as a sequence of state changes

Instead of `emotional music with a beautiful climax`, specify what happens:

| Section | Instruments | Vocal behavior | Energy |
|---|---|---|---|
| Intro | Felt piano only | None | Low |
| Verse 1 | Piano, sparse bass | Single close lead | Low |
| Chorus | Piano, bass, strings, brushes | Lead plus subtle harmony | Moderate |
| Verse 2 | Piano and bass, brushes remain soft | Single lead | Low–moderate |
| Bridge | Cello and piano, drums absent | Restrained lead | Low tension |
| Final chorus | Full acoustic ensemble | Wider doubled lead | Peak |
| Outro | Piano and cello tail | None | Resolution |

The submitted style prompt can compress this map:

```text
Felt-piano introduction; sparse piano/bass verses with single lead.
Choruses add brushed drums, cello and subtle vocal harmonies. Bridge
strips back to piano and cello. Final chorus reaches the fullest
acoustic texture; short resolved piano-and-cello outro.
```

The map is an authoring tool, not a required Suno syntax. If the output is close but the bridge is incorrect, editing just the bridge is more targeted than rebuilding the complete song.

## 8.4 Bar lengths, timelines and cues

If the user requests strict form, write a separate bar plan:

```text
Tempo: 120 quarter-note BPM, 4/4.
Intro: 4 bars (8 s)
Verse: 8 bars (16 s)
Chorus: 8 bars (16 s)
Bridge: 4 bars (8 s)
Final chorus: 8 bars (16 s)
Outro: 4 bars (8 s)
Nominal length: 36 bars = 72 s, excluding any extra reverb tail.
```

A section cue such as `four-bar intro` may help. It is not a sample-accurate sequencing command. Where exact length is mandatory, apply the bar plan in Studio or a DAW after generation, or establish a structured guide track before generation.

# 9. Negative conditioning and creative controls

## 9.1 Using Exclude (D)

The official Exclude field is designed for unwanted sounds, instruments or stylistic properties in Custom mode. [D6] It is a negative steering mechanism from the user's perspective, not an established logical ban on every occurrence.

```text
Style:
Sparse acoustic folk, fingerpicked nylon-string guitar and soft cello,
intimate single lead, natural room ambience.

Exclude:
EDM drops, trap hi-hats, distorted electric guitars, orchestral impacts,
spoken word, choir
```

Use a positive counterpart when a negative is ambiguous. `No heavy drums` leaves open whether drums should be absent or light. `Soft brushed percussion only` expresses the desired alternative. If Exclude is not available in the workflow, describe the desired sound positively and state a concise restriction in natural language.

Avoid long, indiscriminate exclusion lists; they make it harder to reason about why a generation fails. Do not exclude `strings` if cello is required; specify `large orchestral string section` instead. Do not exclude `electronic music` if the intended production includes a synth pad.

## 9.2 Current and legacy creative sliders

Suno's v6 FAQ documents **Variety** and **Max Mode**. The older Creative Sliders help article also describes **Weirdness**, **Style Influence**, and **Audio Influence**. [D3, D9] Do not assume the complete legacy control set is available simultaneously in every v6 workflow; use the controls actually shown in the account and interface.

| Control | Documented direction | Practical initial strategy (H) |
|---|---|---|
| Variety | Changes/expands style-prompt variation; zero retains the submitted style tags more directly | Set to zero for baseline adherence experiments; increase deliberately for exploration |
| Max Mode | Higher-credit generation mode recommended by Suno for longer material and demanding reference/consistency tasks | Compare off/on for a specific difficult brief; do not assume it is always better |
| Weirdness, if available | Ranges from conventional to more unusual output; old documentation identifies 50% as normal | Hold at default in baseline; test lower/higher separately |
| Style Influence, if available | Loose-to-strong adherence to the style input | Compare default vs. stronger settings, especially if style drifts |
| Audio Influence, if available | Strength of audio-reference conditioning | Raise cautiously when preserving reference identity is important, lower for greater stylistic freedom |

Setting Variety to zero does **not** make audio deterministic. Max Mode is not a mathematical adherence guarantee. A slider is not a probability, temperature or numerical conditioning coefficient unless the vendor explicitly establishes that interpretation.

## 9.3 Test settings instead of copying community presets

A plausible tuning experiment:

```text
A: v6, Variety 0, Max off
B: v6, Variety 0, Max on
C: v6, higher Variety, Max off
```

Keep the exact same submitted style, lyrics, exclusions and references. Generate multiple calls per setting. Rate the resulting audio blind if feasible. If A is already satisfactory, the extra credits for B may not be worthwhile. C may produce a better song while adhering less closely to the specified brief. Report both findings.

# 10. References, audio, MIDI and editing

## 10.1 Why reference conditioning can be more useful than extra adjectives

Text is a high-level representation of musical intent. Audio directly contains performance, timing, pitch, timbre and production information, while MIDI explicitly encodes events such as note pitches and timing. Neither guarantees exact preservation after generative transformation, but both can reduce ambiguity in the input.

Suno v6 supports reference workflows using multiple kinds of material [D1, D3]. Use only material you have the necessary rights to use. An audio reference can be a recording you made, an authorized performance, or another suitable permitted asset.

## 10.2 Specify what to preserve and what to change

A reference should have an explicit role:

```text
Use the uploaded original piano sketch as the melodic and harmonic
foundation. Preserve its main motif and phrase lengths as closely as
possible. Change the instrumentation to nylon-string guitar, cello and
soft electric piano. Keep the emotional pacing restrained. Do not
introduce vocals or a dance beat.
```

When there are multiple references, identify them using the names or reference selectors actually supported by the interface. The following notation is a planning convention, not executable reference syntax:

```text
Reference A (my acoustic demo): use its vocal melody and phrase shape.
Reference B (my drum loop): use its rhythmic feel, not its timbre.
Reference C (my instrumental mix): use its sense of space and density.
Create a new acoustic-electronic arrangement. Preserve A's melody as
closely as possible; keep B's groove, but use softer drum sounds.
```

Avoid `make it exactly like all three`. Specify a source for each desired dimension. If a reference and written prompt conflict, resolve the conflict explicitly rather than assuming a known precedence order.

## 10.3 MIDI workflow (D/M)

Suno's November 4, 2026 documentation describes uploading MIDI files to Create in Simple mode. [D10] A MIDI file contains symbolic performance information rather than a recording of the final sound. It can carry note on/off events, timing, velocities, channels and other data, and a Standard MIDI File can contain tempo and meter metadata. Its rendering depends on how a system interprets these events.

A practical approach:

1. Create a MIDI guide for the musical material that must be recognizable: melody, chord progression, bassline or rhythm.
2. Use a clear tempo map, meter and named tracks in the authoring tool.
3. Upload the guide in the supported workflow.
4. Describe target instruments, expression, arrangement and production in the prompt.
5. Evaluate the rendered audio against the source, including pitch, rhythm, bar alignment and harmonic progression.
6. If exact events are required, retain the original MIDI as the authority and edit or replace the generated performance in a timeline.

```text
Render the uploaded original MIDI sketch as a small jazz ensemble.
The main melody is played by muted trumpet; use the chord part as
soft Rhodes voicings and the bass part as upright bass. Preserve the
melodic rhythm and harmony closely. Add restrained brushed drums and
natural small-room ambience. Instrumental only.
```

Do not treat the source MIDI as proof that all generated notes are identical. Inspect the result; if necessary, render the original MIDI with a conventional instrument instead of resampling a generative result.

## 10.4 Editing operation selection

| Problem | Appropriate workflow |
|---|---|
| Entire song has wrong genre | New generation or reference-based Cover |
| Melody is desirable, arrangement is wrong | Cover or reference transformation; verify melody preservation |
| One chorus has wrong words or instruments | Replace Section / local natural-language edit |
| Ending is abrupt or unresolved | Extend or edit ending; crop surplus |
| Song is too long for a video | Crop / Studio / DAW timeline; ensure natural ending |
| Drums are too loud relative to the voice | Stem separation and mix; check artifacts |
| Performance is rhythmically inaccurate | MIDI or timeline correction, retiming, re-rendering |
| Specific mix targets are mandatory | DAW mastering and measurement |

Suno documents Extend, Cover, section replacement and newer natural-language editing in v6. [D3, D11–D14] Availability and exact workflow depend on mode and plan. Stems extracted from a finished mix can contain bleed, artifacts and imperfect separation; they are not necessarily the original isolated recordings.

## 10.5 Targeted editing prompts

Use a scope, requested change, invariants, and acceptance criterion.

```text
Edit only the second chorus. Reduce the backing-vocal layers to a
single subtle harmony; keep the original lead melody, lyrics, tempo,
harmony and verse arrangements. Maintain a smooth transition from the
preceding verse and into the bridge.
```

```text
Replace the final outro with an intimate piano-and-cello cadence.
Retain the existing key, tempo and main motif. Let the instruments
resolve naturally rather than adding another chorus. No new lyrics.
```

```text
Extend from the end of the second verse. Continue with a contrasting
four-bar piano-led bridge, then return to the existing chorus melody
and lyrical hook. Preserve the lead vocal character and overall style.
```

The edit may still alter surrounding transitions or introduce unexpected audio. Listen to the boundaries and compare against the original before accepting it.

## 10.6 Studio and DAW: when natural language is no longer enough

Suno's Studio 2.0 documentation covers timeline, tempo, meter, MIDI, stems and editing tools; it also acknowledges potential timing discrepancies. [D14] A conventional DAW can provide additional precise sequencing, signal processing and metering.

For a media-delivery cue, the rigorous workflow is:

```text
Generate a musically appropriate take
-> select usable material
-> map beats and sections
-> edit to required timing and format
-> repair balance / noise / vocal artifacts
-> measure loudness and true peak
-> audition against target media
-> export and archive
```

This avoids asking a text generator to do deterministic sample editing it cannot be assumed to perform.

# 11. Complete prompt recipes

All examples below are original, illustrative, and untested in this handbook. They are starting hypotheses, not certified high-adherence prompts. `Style`, `Lyrics`, `Exclude` and `Controls` identify intended interface fields; do not paste those headings together unless using a natural-language Simple mode brief. Where no lyric text is provided, use instrumental mode if appropriate or supply the actual lyrics separately.

## 11.1 Sparse acoustic singer-songwriter

**Goal:** a warm, intimate original song with a restrained chorus.

**Style**

```text
Intimate contemporary acoustic folk, target 78 BPM, gently flowing
straight 4/4. Fingerpicked steel-string guitar carries the rhythm;
felt piano answers the vocal, with a low cello counterline entering
in the chorus. Single warm low-register lead, close and conversational,
clear consonants, light natural vibrato. Sparse verses, slightly fuller
chorus with subtle harmony, stripped bridge, quiet resolved ending.
Organic room tone, natural dynamics, uncluttered center.
```

**Lyrics**

```text
[Verse 1]
I left a light beside the door
The evening fell across the floor
The city hummed a distant tune
I waited underneath the moon

[Chorus]
There is a place for us to go
Beyond the roads we used to know
A little warmth, a little time
A quiet world that could be mine

[Verse 2]
The morning moved across the wall
I heard the birds begin to call
The things I thought I had to keep
Were only echoes left from sleep

[Bridge]
Let the silence settle in
Let the daylight now begin

[Final Chorus]
There is a place for us to go
Beyond the roads we used to know
A little warmth, a little time
A quiet world that could be mine

[Outro]
```

**Exclude**

```text
Distorted guitars, trap drums, stadium drums, orchestral impacts,
spoken word, large choir
```

**Check:** lead remains intimate; the cello supports rather than dominates; no bombastic climax; text is preserved.

## 11.2 1980s-inspired synth-pop with a modern finish

**Style**

```text
Melodic mid-1980s-inspired synth-pop, target 114 BPM, straight 4/4,
four-on-floor kick and crisp electronic snare. Sequenced analog-style
bass pulse, bright arpeggiated synth, warm sustained polysynth chords.
Clear mid-register lead with restrained verse delivery and memorable
sustained chorus hook; quiet vocal doubles in chorus. Brief synth
interlude, final chorus, clean resolved ending. Vintage drum-machine
color with controlled modern low end and clear stereo separation.
```

**Exclude:** aggressive EDM drop, dubstep growls, trap rolls, distorted metal guitars.

**Check:** distinguish historical timbral aesthetic from modern festival EDM. The requested synth behavior matters more than a specific synthesizer brand.

## 11.3 Jazz ballad without vocals

**Style**

```text
Instrumental late-night small-combo jazz ballad, around 68 quarter-note
BPM, relaxed 4/4 with gentle swing. Muted trumpet carries a lyrical
melody; upright bass plays sparse supportive notes, Rhodes-like electric
piano supplies extended chords, brushed drums maintain a quiet pocket.
A short melodic improvisation followed by a return of the opening theme.
Intimate small-room sound, warm but clear midrange, natural dynamics.
```

**Exclude:** singing, scat, spoken word, big-band brass, electronic dance drums, lush orchestral pads.

**Check:** instrumentation, swing, melodic return, absence of voice. If precise jazz chords are essential, provide MIDI.

## 11.4 Minimal ambient underscore for spoken narration

**Style**

```text
Purely instrumental minimalist ambient underscore, very slow harmonic
motion, soft non-distracting pulse near 70 BPM. Felt piano with widely
spaced notes, low warm synth pad and subtle cello harmonics. No prominent
lead melody under narration; low event density, gentle dynamics and
smooth sustained transitions. Dark-soft upper register, clear center,
modest stereo width. Gradual textural evolution, quiet resolved ending.
```

**Exclude:** human vocals, speech, choir, emphatic drums, cinematic impacts, abrupt drops, bright busy arpeggios.

**Check:** audition under real dialogue, not in isolation. Confirm the music does not compete for attention or mask consonants. Set final level in post-production.

## 11.5 Cinematic tension without a conventional trailer climax

**Style**

```text
Instrumental psychological suspense score, target 84 BPM, restrained
regular pulse. Low cello ostinato and bass clarinet, sparse muted piano
attacks, distant granular texture, sustained dissonant intervals with
slow unresolved harmonic motion. Gradual increase in note density and
register over the middle section, then a sudden thinning of the texture.
Keep tension intimate rather than heroic. Dark room ambience, controlled
sub-bass, clear acoustic attacks, soft unresolved final tone.
```

**Exclude:** epic brass, trailer impacts, triumphant major-key fanfare, massive choir, EDM drops, vocals.

**Check:** emotional arousal rises without blockbuster-style orchestration. Use timeline editing for synchronization to picture.

## 11.6 Progressive instrumental rock in irregular meter

**Style**

```text
Instrumental progressive rock, target quarter-note pulse near 112 BPM.
Main riff in 7/8 grouped 2+2+3 eighth notes, repeated clearly by clean
angular electric guitar and melodic bass. Drum accents reinforce the
same grouping. Contrasting middle in 4/4 with wider sustained guitar
chords, then return to the seven-eighth riff. Controlled overdrive,
articulated live drums, clear separation and tight bass.
```

**Exclude:** vocals, blast beats, symphonic choir, automatic four-on-floor dance beat.

**Check:** manually count repeated accent groups; confirm that irregular meter persists where requested. If text generations repeatedly fail, switch to a MIDI riff and drum-accent reference. Do not accept a superficially progressive sound as proof of 7/8.

## 11.7 Neo-soul with groove and harmonic direction

**Style**

```text
Contemporary neo-soul, target 88 BPM, relaxed swung-sixteenth pocket,
syncopated electric bass and soft kick/snare interplay. Rhodes-like
extended chord voicings, occasional clean guitar responses between
vocal phrases. Warm centered lead, conversational verse with selective
melisma at phrase endings, chorus adds subtle stacked harmonies.
Intimate dynamics, rounded drum transients, warm clear low mids,
uncluttered vocal space, live-ensemble feel.
```

**Exclude:** aggressive trap hats, festival EDM, excessive orchestral strings, constant vocal runs.

**Check:** groove, chord color, lead articulation and controlled ornamentation. If rhythm feels too quantized, compare explicit `loose live pocket` vs. the baseline phrase rather than changing genre.

## 11.8 Two-voice duet with section-level assignment

**Style**

```text
Intimate acoustic pop duet, target 90 BPM, stable 4/4. Two contrasting
leads: warm low male voice and clear mid-register female voice.
First verse is male solo, second verse is female solo; choruses use
both voices with close harmony. Acoustic piano and soft guitar support
the voices. Bridge features short alternating lines. Keep voices
centered and intelligible, with a restrained natural mix.
```

**Lyrics**

```text
[Verse 1 - Male Lead]
I found the key beside the stone
I thought I had to walk alone

[Verse 2 - Female Lead]
I saw the light across the bay
I knew that you were on your way

[Chorus - Duet]
We meet where all the rivers run
Two separate roads beneath one sun

[Bridge - Male Lead]
I hear the water rise

[Bridge - Female Lead]
I see the morning skies

[Final Chorus - Duet]
We meet where all the rivers run
Two separate roads beneath one sun
```

**Check:** speaker assignment, continuity and accurate lyrics. Do not select a single-gender control if that conflicts with the duet. The bracketed voice assignments are experimental cues; use separate vocal generations or editing if strict assignment cannot be achieved.

## 11.9 Hebrew-language acoustic chamber pop

**Style**

```text
Contemporary Hebrew-language chamber pop, target 86 BPM, gentle 4/4.
Felt piano and fingerpicked acoustic guitar carry a restrained verse;
soft bowed cello and light percussion enter in the chorus. Close
natural lead with clear Israeli Hebrew diction, natural word stress,
mostly syllabic phrasing and restrained vibrato. Hopeful but reflective,
organic room tone, clean vocal center, quiet acoustic ending.
```

**Lyrics** (original; left in the intended sung language)

```text
[Verse 1]
בין הרחובות יורד האור
עוד רגע והכול יחזור
אני שומרת לי מקום
למחשבה, לשקט, לחלום

[Chorus]
עוד צעד קטן אל המחר
גם אם השביל עוד לא מוכר
אור רך עולה מתוך הלילה
ואני ממשיכה הלאה
```

**Check:** correct stress and wording using a native Hebrew speaker; test alternative vocalization only where a real pronunciation failure occurs. This example uses a feminine first-person lyrical voice; change the lyrics if the intended perspective differs.

## 11.10 Educational song with intelligible words

**Style**

```text
Clear upbeat educational acoustic pop, target 104 BPM, steady 4/4,
light guitar, piano and simple percussion. One friendly natural lead,
very clear consonants, mostly syllabic singing, compact phrases with
space between lines. Repeated short chorus hook, easy-to-follow melody,
controlled instrumental levels beneath the vocal, no dense harmonies.
```

**Lyrics**

```text
[Verse]
Break the problem into parts
Find the pattern where it starts
Choose the steps and make them clear
Test the plan when answers appear

[Chorus]
Think it through and try again
Change the steps and test your plan
```

**Check:** scientific and educational content must be reviewed before use; exact words and intelligibility are more important than vocal ornamentation. Do not mistake the illustrative lyrics for a complete lesson on computational thinking.

## 11.11 A 15-second brand sting or podcast ident

**Simple mode brief**

```text
Create a short instrumental podcast identity, designed as a compact
15-second cue. A memorable three-note marimba motif, soft electronic
bass and light crisp percussion. Modern, curious and optimistic;
minimal arrangement, immediate motif entrance and a decisive resolved
ending. No speech, no singing, no long build or extended outro.
```

**Check:** edit to exactly 15 seconds and verify it works at the beginning/end of speech. Retain a consistent melodic guide for alternate versions. At 120 quarter-note BPM in 4/4, 15 seconds equals 7.5 bars; a conventional eight-bar version would be 16 seconds, so use a deliberate trim, a different tempo, or a planned partial bar.

## 11.12 Controlled electronic build without an EDM drop

**Style**

```text
Instrumental minimal melodic electronic music, target 122 BPM, stable
four-on-floor kick, short syncopated bass, soft closed hi-hat and muted
synth arpeggio. Start with two layers; gradually add evolving pad and
percussion through the middle. Maintain steady groove and moderate
energy, with subtle changes in filter color rather than a dramatic drop.
Clean restrained mix, tight low end, gradual reduction toward the end.
```

**Exclude:** festival EDM drop, oversized risers, supersaw lead, vocal chops, screaming synths, spoken word.

**Check:** stable energy, no dramatic arrangement reset. If looping is required, construct and audition the loop boundary in a timeline; the word `loopable` does not ensure seamless sample continuity.

## 11.13 Lo-fi instrumental with controlled imperfections

**Style**

```text
Instrumental downtempo lo-fi hip-hop, target 78 BPM, relaxed off-grid
feel, rounded kick and soft snare, sparse dusty electric-piano chord
loop, warm muted bass, occasional vinyl-like texture. Keep melodic
activity low, with small harmonic variations and no aggressive fills.
Warm rolled-off highs, subtle tape-like saturation, soft transients.
```

**Exclude:** audible speech, rap, prominent vocal chops, piercing hats, heavy distortion, exaggerated crackle.

**Check:** intended coloration is distinct from unwanted clipping, unstable timbre or digital artifacts. Lo-fi is a production aesthetic, not a license for poor intelligibility or unpleasant distortion.

## 11.14 Original acoustic melody transformed into chamber orchestration

**Simple mode with an authorized reference**

```text
Use my uploaded original hummed melody as the thematic source. Render
it as an instrumental chamber piece with solo clarinet carrying the
melody, soft string quartet accompaniment and sparse piano responses.
Preserve the melodic contour and phrase rhythm closely, without copying
the humming timbre. Keep a gentle andante feel, quiet dynamics and a
warm small-hall ambience. End with a gentle tonal resolution.
```

**Check:** compare the performed clarinet melody against the source. If note-for-note preservation is mandatory, transcribe the humming to MIDI and retain that as the canonical melody.

# 12. Troubleshooting and targeted iteration

## 12.1 Diagnosis table

| Observed failure | Likely issues to investigate (not proven internal causes) | Targeted intervention |
|---|---|---|
| Genre is incorrect | Broad genre label, conflicting influences, variation/personalization | Use primary genre and 2–3 audible markers; lower Variety if available; keep other fields fixed |
| Tempo is incorrect | Text target not enforced; half/double ambiguity | State beat unit, meter and groove; measure; provide guide track or retime |
| Meter drifts to 4/4 | Genre conventions or inadequate rhythmic representation | Give accent grouping and recurring riff; MIDI guide; manual verification |
| Harmony or key is wrong | Text specifies labels rather than events | Use a harmonic guide or MIDI; transcribe; transpose if musically appropriate |
| Unwanted instruments appear | Positive description too broad; incompatible exclusion | Name required palette and roles; exclude specific unwanted sounds |
| Required instrument is inaudible | Instrument present but masked; overcrowded arrangement | Make it a foreground role; remove competing layers; separate stems |
| Voices appear in instrumental | Vocal-like associations or insufficiently strict workflow | Enable instrumental setting, specify synthetic/instrumental alternatives, exclude vocal textures |
| Wrong voice character | Range, timbre and delivery underspecified | Describe each separately; use available voice controls or authorized references |
| Duet roles mix | Local assignments not reliably followed | Use short explicit cues; generate sections separately or edit |
| Wrong language or mispronunciation | Orthographic ambiguity, unfamiliar terms, forced prosody | Use native script, explicit language, simpler phrase grouping; test targeted respelling |
| Lyrics omitted or added | Long or dense lines, repeated structure ambiguities | Shorten if editable, repeat exact chorus, simplify cues; compare transcript |
| Meta instructions are sung | Lyrics field contains instruction-like prose | Move instructions to Style; use concise structure labels; edit contaminated section |
| Too many vocal runs | Style-associated ornamentation | `Mostly syllabic, straight tone, clear consonants`; targeted exclusions |
| Chorus sounds identical to verse | Insufficient local contrast | Specify layer changes, vocal range, harmonic color or rhythmic density |
| Excessively epic climax | Genre/emotion descriptors imply a larger sound | `Restrained small ensemble, no large crescendo`; exclude impacts/brass/choir |
| Muddy mix | Too many layers in same register, long reverb | Specify sparse texture, distinct registers, dry lead, controlled low end; mix stems |
| Ending is cut off | Duration or structural mismatch | Extend, specify final cadence, edit/crop and listen to tail |
| Seamless loop has audible seam | Text cannot enforce waveform continuity | Cut on appropriate beat/zero-crossing as needed; crossfade; verify loop by repetition |
| All rerolls sound too similar | Narrow conditioning or personalization | Increase Variety or compare v6-wild; explore one changed variable |
| Too much variation across takes | Exploratory model/settings, weak anchors | Use v6, lower Variety, consistent references and exact submitted text |

These diagnoses describe controllable hypotheses. They should not be presented as confirmed information about model internals.

## 12.2 A disciplined revision loop

```text
1. Write and prioritize the musical brief.
2. Generate an initial batch.
3. Listen to each candidate without changing the criteria.
4. Identify the highest-priority unmet requirement.
5. Choose one meaningful intervention.
6. Preserve the original prompt and best audio.
7. Generate or edit a new batch.
8. Score the new output against the original brief.
9. Accept, revise again, or switch to a more direct control method.
```

Example: a chamber-folk recording has an ideal lead but introduces loud drums in chorus.

- Do not rewrite the whole genre, tempo, voice and arrangement simultaneously.
- First try a local edit of the chorus specifying soft brushes and preserved vocal/tempo.
- If the editing workflow is unavailable, revise the instrument role and exclusion list in a new-generation comparison.
- If the stem workflow provides usable separation, lowering the drum stem may solve the problem without regenerating the song.

## 12.3 Negative evidence and stop rules

If three or four rounds fail the same essential condition, consider whether a better representation exists. This number is a practical time-budget suggestion, not a statistical threshold. Continually adding synonyms for an unmet exact chord progression is less promising than giving the actual notes or editing the arrangement. Stop when a candidate satisfies the required gates and further iteration is unlikely to add enough value.

# 13. Scientific testing and quantitative evaluation

## 13.1 Research questions must be operational

A useful experiment asks whether a precisely defined intervention changes a measured outcome. Avoid questions such as `Which is the best prompt?` without a target population, task, model or scoring criterion.

Examples:

| Research question | Independent variable | Dependent variable |
|---|---|---|
| Does explicit beat-unit wording improve tempo alignment? | `96 BPM` vs. `96 quarter-note BPM, stable 4/4` | Absolute tempo deviation and pass rate |
| Does naming instrument roles improve arrangement adherence? | Instrument list vs. relational role description | Presence and role score per instrument |
| Do local section labels improve form adherence? | Lyrics without labels vs. same lyrics with labels | Ordered section match and repetitions |
| Does a targeted Exclude field reduce unwanted voices? | Same instrumental prompt, with/without exclusion | Proportion of tracks with audible voice |
| Does Max Mode improve long-track continuity? | Max off vs. on | Vocal/timbre consistency, form and credit cost |
| Does a MIDI guide improve chord adherence? | Text-only vs. same text plus MIDI guide | Chord agreement, note/rhythm deviation |

The treatment may change multiple semantic features at once. For example, adding `stable 4/4` changes more than beat-unit wording. If the hypothesis concerns only the beat unit, isolate that phrase rather than adding meter and stability together.

## 13.2 Preregister the protocol

Before collecting audio, document:

```text
Question: Does explicit instrument-role language improve adherence?
Model: v6, fixed account and mode
Population: eight prespecified acoustic-song briefs
A: instrument names only
B: same names plus explicit musical roles and section presence
Calls: five independent generation requests per condition per brief
Candidates: retain all returned candidates, including failures
Primary outcome: proportion satisfying all essential instrument roles
Secondary outcomes: instrument presence, quality, coherence, cost
Raters: two blinded listeners; adjudicate disagreement
Order: randomize or interleave A/B requests within each brief
Stopping rule: finish planned runs; report exclusions and errors
```

At two returned candidates per generation request, this example yields 160 recordings (8 briefs × 2 conditions × 5 calls × 2 candidates). The two outputs from one request should be treated as potentially correlated, not automatically as independent experimental replicates. The sample is illustrative, not a statistically powered universal recommendation. Estimate required sample size from a pilot, meaningful effect size and variability.

A low-cost pilot might use one brief and 5–10 calls per condition. This provides directional evidence for that specific brief, not a general model-wide claim. Avoid discarding bad songs to make the method look effective. Select the best result for production only after keeping the full experimental record.

## 13.3 Controlled variables and reproducibility

Record at minimum:

```csv
experiment_id,brief_id,condition,call_id,candidate_index,date_utc,model,mode,style_exact,lyrics_version,exclude_exact,variety,max_mode,other_controls,reference_id,operation,output_id,duration_s,cost_credits,status
```

Record the account's relevant personalization state without collecting unnecessary private information. Use file hashes for reference assets and exact prompt text if reproducibility matters. Keep source audio, outputs and analysis software versions. If a product update occurs during testing, treat the pre/post batches separately. No public user-accessible random seed control is established in the sources checked; reproducibility here means replicating the protocol and estimating the output distribution, not reconstructing identical waveforms.

## 13.4 Scoring rubric

Use anchored ordinal scores. Example scale for each requirement:

| Score | Anchor |
|---:|---|
| 0 | Absent or contradicts the requested property |
| 1 | Weak evidence; substantial deviation |
| 2 | Partial match; clearly perceptible shortcomings |
| 3 | Mostly matches with minor deviations |
| 4 | Matches the specified acceptance standard |

A sample project-specific rubric:

| Criterion | Weight | Score 4 condition |
|---|---:|---|
| Primary genre | 15 | Clear requested style and rhythmic identity |
| Tempo / groove | 10 | Measured pulse within tolerance; correct groove |
| Instruments and roles | 20 | All essential instruments present with assigned roles |
| Vocal or instrumental identity | 20 | Required vocal delivery, or strictly instrumental |
| Form and section contrast | 15 | Expected sequence and meaningful section differentiation |
| Emotional intention | 10 | Intended valence and arousal perceived by listeners |
| Production aesthetic | 10 | Clear target spatial and timbral character |

Normalize to 0–100:

```text
Adherence_percent = 100 * sum(weight_i * score_i / 4) / sum(weight_i)
```

For scores `[4, 3, 3, 4, 2, 3, 4]` and the weights above, the result is 82.5%. This is a weighted project score, not a probability that Suno obeys the prompt. Independently score audio quality, musical coherence and listener preference. Do not combine them into the adherence score unless the brief defines them as explicit criteria.

Hard gates may include:

```text
- No human vocal sound for an instrumental-only requirement.
- All required lyric words are present and intelligible.
- No unapproved lyrical content.
- Exact duration after final editing for delivery.
```

A gate failure means rejection regardless of weighted score. Use `unknown` for criteria not yet measured; do not silently score unknown as success. Define missing-data treatment in advance.

## 13.5 Measuring objective musical features

| Feature | Suggested measure | Main limitation |
|---|---|---|
| Duration | Sample count / sample rate; decoded duration | Reverb tails, silence and padding may complicate musical duration |
| BPM | Beat tracker plus human beat/tap verification | Half/double errors, rubato, meter ambiguity |
| Meter | Downbeat analysis and manual bar counting | Automated meter estimation is not universally reliable |
| Key/mode | Chroma/key estimator and musical transcription | Modulation, modal ambiguity, short samples |
| Chord progression | Time-aligned chord labels and expert audit | Voicings, inversions and ambiguous harmony |
| Melody | Pitch tracking or transcribed MIDI compared to reference | Polyphonic pitch tracking errors, vibrato and ornaments |
| Instrument presence | Expert listening, isolated stems, optional classifiers | Misclassification, masking and stem leakage |
| Form | Timestamped section annotation | Section boundaries can be subjective |
| Lyrics | Reference vs. transcribed words; native-speaker audit | Speech recognizers may be poor on singing |
| Loudness | Integrated LUFS using BS.1770-compliant meter | Does not measure perceived musical quality |
| True peak | Oversampled true-peak meter, dBTP | Sample peak is not equivalent to true peak |
| Audio/text similarity | CLAP or another validated embedding score | Global similarity may ignore local events or exact constraints |

For tempo, compute absolute deviation:

```text
absolute_error_bpm = abs(measured_bpm - target_bpm)
relative_error_pct = 100 * absolute_error_bpm / target_bpm
pass = absolute_error_bpm <= predefined_tolerance_bpm
```

At a 96 BPM target, a verified 100 BPM result has an absolute error of 4 BPM and relative error of approximately 4.17%. Do not count 48 BPM as an exact match unless the beat-unit ambiguity has been resolved by the protocol.

For exact lyric comparison, use word error rate:

```text
WER = (substitutions + deletions + insertions) / reference_word_count
```

Define normalization of punctuation, capitalization, vocalized repetitions, contractions, and script before computing WER. A 0% WER does not guarantee correct pronunciation, speaker assignment or musical phrasing. Use expert listening alongside automated transcription.

For form, record each target section and observed time range. Define whether repeated choruses, shortened intros or a missing bridge count as failures. Edit distance on the section-label sequence can help compare structural match, but it does not capture exact durations or musical quality.

## 13.6 Optional local Python analysis

This example is an external analysis utility, not Suno code or an official API. It estimates duration, pulse, pitch-class profile and integrated loudness from an exported file. Install a compatible `librosa`, `numpy`, `soundfile` and `pyloudnorm` environment. Run on local files you have the right to analyze. Versions and codec support vary.

```python
from pathlib import Path
import numpy as np
import librosa
import soundfile as sf
import pyloudnorm as pyln

path = Path('candidate.wav')
audio, sr = sf.read(path, always_2d=True)  # frames x channels
mono = audio.mean(axis=1)

if len(mono) == 0:
    raise ValueError('Empty audio file')

tempo, beats = librosa.beat.beat_track(y=mono, sr=sr)
estimated_bpm = float(np.asarray(tempo).reshape(-1)[0])
beat_times = librosa.frames_to_time(beats, sr=sr)
chroma = librosa.feature.chroma_stft(y=mono, sr=sr)
mean_chroma = chroma.mean(axis=1)

print('Duration seconds:', len(mono) / sr)
print('Estimated BPM (verify beat unit):', estimated_bpm)
print('Detected beat count:', len(beat_times))
print('Mean pitch-class profile:', mean_chroma.round(3))

# The meter requires a sufficiently long signal and supported channels.
if len(audio) / sr >= 0.4 and audio.shape[1] in (1, 2):
    loudness = pyln.Meter(sr).integrated_loudness(audio)
    print('Estimated integrated loudness LUFS:', loudness)

# This is sample peak, not an oversampled true-peak measurement.
peak = np.max(np.abs(audio))
print('Sample peak dBFS:', 20 * np.log10(max(peak, 1e-12)))
```

Mean chroma is not a key label. Do not simply identify the highest chroma bin as the tonic. Beat-tracker BPM is a hypothesis to validate. For professional compliance, use a standards-compliant true-peak and loudness measurement tool. The snippet is supplied as an illustrative implementation and was not run against actual Suno outputs for this edition. See [T1–T3].

## 13.7 Listener studies

Separate the evaluation perspectives:

- **Musical expert:** checks chords, meter, section structure, arrangement and execution.
- **Target listener:** evaluates intended affect, intelligibility and usability for the real context.
- **Production evaluator:** checks balance, artifacts, dynamics and technical delivery.

Use level-matched playback where perceived quality or emotion is compared, and retain the unmodified audio for technical measurement. Randomize listening order. Hide prompt condition from raters when possible, but provide the scoring target without revealing the treatment. For a narration cue, evaluate with the narration present as well as alone.

Report inter-rater agreement using a suitable statistic (for example, weighted Cohen's kappa for two raters on ordinal scores, or a justified intraclass correlation for aggregated ratings). A low-agreement criterion may need a more precise operational definition. Do not replace human judgments with a single embedding score.

## 13.8 Statistical analysis

Report the number of briefs, generation calls, returned candidates and eligible candidates. Include rejected and failed generations with a prespecified accounting method. For each condition report:

```text
Gate pass rate = number of acceptable candidates / number evaluated
Mean or median adherence = summary of per-candidate scores
Cost per accepted candidate = total generation credits / accepted candidates
```

If no candidate is accepted, cost per accepted candidate is undefined/infinite for that run; report the actual expenditure and zero accepts.

For a single proportion estimated from independent observations, a Wilson confidence interval is preferable to a naive normal approximation for small samples. For example, 8 passes among 20 independent observations gives an observed rate of 40% with a Wilson 95% interval of approximately 22–61%. When observations are clustered by generation call or brief, an ordinary binomial interval can underestimate uncertainty. Use cluster-aware resampling or an appropriate hierarchical model. For A/B comparisons, preserve the matching by brief and account for calls and rater effects where applicable.

Do not report causal improvement from a cherry-picked pair of songs. Report effect sizes with uncertainty. If testing many prompt variants, distinguish exploratory results from confirmatory tests and account for multiple comparisons where relevant.

## 13.9 Example experiment: prompt length versus meaningful detail

Use identical instrumental brief, model and controls.

```text
A: Instrumental ambient chamber music, quiet and reflective.

B: Instrumental ambient chamber music, quiet and reflective, felt
piano with widely spaced notes, soft cello harmonics, slowly changing
warm pad, sparse texture, no prominent lead melody, short room ambience.

C: Instrumental ambient chamber music, quiet, peaceful, serene, calm,
tranquil, relaxing, tender, restful, soothing, gentle, mellow, beautiful,
meditative and contemplative.
```

B adds observable information; C primarily adds redundant affective terms. A/B/C tests the practical effect of informative versus redundant elaboration, not pure character length. Record actual character counts and any automatic rewriting. If testing length in isolation, design a more carefully controlled semantic manipulation.

# 14. A specification for an automated prompt-writing assistant

This section is designed for integration into an LLM workflow, a custom agent, an MCP-enabled assistant or an internal prompt builder. It does not describe an official Suno API schema.

## 14.1 Input schema

```json
{
  "purpose": "background music for a documentary",
  "output_type": "instrumental",
  "model_preference": "v6",
  "access_constraints": [],
  "genre": {"primary": "chamber ambient", "secondary": []},
  "tempo": {"bpm": 76, "beat_unit": "quarter", "tolerance": 5},
  "meter": "4/4",
  "groove": "soft regular pulse",
  "harmony": "minor-modal, slow changes",
  "melody": "small recurring descending motif",
  "instruments": [
    {"name": "felt piano", "role": "foreground motif", "sections": ["intro", "development"]},
    {"name": "cello", "role": "quiet sustained counterline", "sections": ["development"]}
  ],
  "vocals": {"enabled": false},
  "lyrics": null,
  "structure": ["intro", "development", "resolved outro"],
  "emotion": {"valence": "mixed", "arousal": "low"},
  "production": {"space": "small room", "density": "sparse"},
  "duration": {"target_seconds": 90, "exact": true},
  "exclusions": ["human vocals", "cinematic impacts"],
  "references": [],
  "requirements": [
    {"criterion": "no audible human voice", "priority": "must"},
    {"criterion": "exact final duration", "priority": "must"}
  ]
}
```

All fields except the actual submitted field values belong to the assistant's planning representation. Do not insert arbitrary JSON keys, tag weights or invented API parameters into Suno. If the user has not specified a musical property and it is not required for consistency, leave it unspecified rather than inventing precision.

## 14.2 Recommended transformation pipeline

```text
User brief
  -> semantic extraction
  -> identify unknowns and priorities
  -> detect contradictions and impossible timing
  -> choose mode / model / available controls
  -> decide which constraints need audio or MIDI references
  -> write concise positive style
  -> preserve original lyrics and add restrained structure cues
  -> write focused exclusion list
  -> define acceptance criteria
  -> propose targeted A/B variants when useful
  -> generate only if authorized and connected
  -> analyze/listen to returned audio
  -> revise one high-priority unmet dimension
```

The agent should distinguish user-specified constraints from creative defaults. It should not invent a precise BPM if the user only wants a slow piece unless it explicitly labels that BPM as a suggested starting point. It should not silently change fixed lyrics to improve rhyme.

## 14.3 Reusable system instruction for a Suno prompt specialist

The following is an original, standalone prompt intended for a language model that drafts Suno prompts, not for the Suno Style field itself.

```text
ROLE
You are a technical music-prompt engineer and producer's assistant
specializing in the current Suno model family. Convert musical intent
into coherent, field-specific generation instructions.

EVIDENCE POLICY
Distinguish documented product features from music theory, practical
heuristics, and unverified community conventions. Never claim that
text prompts guarantee exact tempo, key, chord progression, duration,
voice identity, instrument isolation, or sample-level mixing settings.
Do not invent weighting syntax, character limits, API fields or
reserved tags. If version-specific information is uncertain, say so.

INTENT EXTRACTION
Extract the intended function, genre, rhythmic identity, harmonic
language, instrumentation, vocal character, language, lyrics, form,
emotional trajectory, production aesthetic and forbidden elements.
Classify them as MUST, SHOULD, MAY, or MUST NOT. Preserve exact user
lyrics unless explicitly authorized to revise them.

CONFLICT RESOLUTION
Flag incompatible constraints. Prefer a coherent primary genre and
assign secondary influences to specific roles. Distinguish global
properties from section-specific exceptions. Ask a question only if
an unresolved choice materially affects the result; otherwise state
reasonable defaults separately.

WORKFLOW SELECTION
Use the current model and mode appropriate to the brief and user's
access. For fixed lyrics and field separation, prefer Custom when
available. For multiple references, MIDI or natural-language edits,
use the relevant documented workflow. Recommend external editing for
exact symbolic, timing or mastering constraints.

PROMPT WRITING
Write the style text in concise musical English. Specify the core
identity, tempo/meter if relevant, groove, sound sources and roles,
vocal delivery, arrangement changes and production aesthetics.
Prioritize observable outcomes over generic quality words. Use only
necessary details. Put actual sung text in Lyrics, with conventional
section labels and minimal local cues. Put specific unwanted elements
in Exclude if the interface supports it. Do not contradict the style.

OUTPUT
Return the following separately:
1. Assumptions / unresolved constraints (brief).
2. Recommended mode and model, with a reason.
3. Ready-to-paste Style text, or a Simple mode prompt.
4. Lyrics (if supplied or requested; otherwise omit).
5. Exclude text (when relevant and available).
6. Suggested controls (only if documented and visible; otherwise
   describe what to verify in the UI).
7. References or editing plan if exact control requires them.
8. Measurable acceptance checklist.
9. Optional alternative prompts, each changing one meaningful axis.

EVALUATION
Never claim to have heard a generated recording without audio access.
When audio is available, evaluate actual adherence and quality
separately, report uncertainty, and recommend one focused revision.
Never claim that a requested property is present solely because it
appears in the prompt. Retain the original version for comparison.

RIGHTS
Use only original or authorized lyrics, audio, voices and references.
Describe musical characteristics rather than attempting to evade
artist-name, voice or copyright safeguards.
```

## 14.4 Output schema for a prompt builder

```json
{
  "model_recommendation": "v6 if available, otherwise v6-mini",
  "mode": "custom",
  "style": "Purely instrumental chamber ambient, ...",
  "lyrics": null,
  "exclude": "human vocals, cinematic impacts",
  "controls_to_verify": {
    "instrumental": true,
    "variety": 0,
    "max_mode": "compare if needed"
  },
  "assumptions": ["Quarter-note pulse is the intended BPM unit"],
  "acceptance_checks": ["No voice anywhere", "Measure and edit to 90 seconds"],
  "external_editing": ["Trim or arrange to exact duration"],
  "alternatives": []
}
```

This is a suggested data model for the assistant, not a request format for Suno. Map it to the actual UI or a currently documented integration. Suno has published an MCP integration description [D18]; if using such an integration, inspect its current tool schema, required permissions and credit implications rather than inferring calls from this handbook.

# 15. Unsupported claims and common misconceptions

| Claim | Technical assessment |
|---|---|
| A longer prompt is always better. | Unsupported. Specificity, compatibility and relevance matter more than sheer length. |
| The first word always receives the highest weight. | No public v6 weighting specification establishes this. Clear ordering is a writing heuristic. |
| Repeating a tag three times multiplies its influence. | Unverified; redundancy can confound testing. |
| `(piano:1.5)`, `((piano))`, `::2`, or capitalized tags enforce exact weights. | Do not transfer syntax from image-generation systems without Suno-specific evidence. |
| Every square-bracket instruction is a recognized command. | Structural labels are documented; arbitrary bracket syntax is not a guaranteed parser grammar. |
| `[End]` stops generation immediately. | Unverified as an exact stopping command; edit to the actual endpoint. |
| A fixed BPM in Style sets the generation clock. | Text describes intent. Measure actual pulse; use a grid/reference for precision. |
| Writing a chord progression guarantees every chord. | Symbolic adherence must be verified; use MIDI or edited accompaniment. |
| 100% Style Influence makes every word mandatory. | Not established. Slider behavior is directional, not a constraint solver. |
| Variety 0 guarantees identical outputs. | False inference: reduced prompt variation is not deterministic audio generation. |
| Max Mode guarantees superior results. | Documented as a higher-credit option for demanding tasks, not a universal performance guarantee. |
| Exclude guarantees the forbidden sound is absent. | It is a steering input; verify by listening. |
| Instrumental mode prevents every possible human-like sound. | Do not assume perfect compliance; distinguish actual voice from voice-like synthesized sound. |
| A specific microphone, plugin or compressor name guarantees that equipment was used. | Text can evoke an aesthetic; it does not establish the actual production signal chain. |
| A precise LUFS value in Style guarantees a mastered file. | Requires measurement and, if necessary, actual signal processing. |
| English works best for every task and language. | Not established universally; test relevant languages and preserve the intended lyric script. |
| A prompt that worked once is a reliable recipe. | One successful generation is anecdotal evidence; repeat and evaluate all outputs. |
| An audio similarity score proves exact prompt adherence. | Embedding similarity is a proxy; test fine-grained constraints separately. |
| A commercially usable track is automatically copyright-protected. | Platform permissions and legal copyright protection are distinct. |

Avoid treating community-generated tag dictionaries as authoritative specifications. Public examples can inspire hypotheses, but may omit failed generations, refer to outdated models, or include hidden changes to settings and references. Similarly, do not assert a fixed style/lyrics character limit from an old model without checking the current interface. If a field truncates text, shorten intelligently, preserve essential constraints, and record the actual submitted content.

# 16. Rights, publication and responsible use

Suno's help materials distinguish original input lyrics, permissions for generated music under different plans, and copyright eligibility. [D4, D15–D17] These are separate questions. Verify the current terms and your intended use, including any relevant third-party rights. This handbook is not legal advice.

When creating musical references:

- Use audio, lyrics, voices and MIDI that you own or are authorized to use.
- Do not assume that a publicly accessible recording is available for unrestricted generation or remixing.
- Do not bypass moderation, artist-name or voice safeguards.
- Describe genre, era, instrumental technique, rhythmic structure and production characteristics without implying unauthorized identity imitation.
- Keep an archive of original inputs, edits, licenses, creation date, applicable subscription status and exported files for professional projects.
- Review generated lyrics for factual accuracy, unintended offensive language and suitability for the audience.

For educational or institutional use, also check whether student or staff voices may be uploaded, whether consent is informed, and whether publication and distribution comply with the institution's policy. A technical ability to generate music is not equivalent to permission to use a particular person's voice or copyrighted material.

# 17. Operational checklists

## 17.1 Before generation

- [ ] Define the function of the piece and its audience.
- [ ] Identify hard requirements and optional preferences.
- [ ] Choose the primary genre, tempo/groove, and core instrumentation.
- [ ] Specify musical roles and section contrast where relevant.
- [ ] Decide whether voice-like sounds are permitted.
- [ ] Provide actual lyrics and language if the words are fixed.
- [ ] Verify that the style, lyrics, exclusions and references do not conflict.
- [ ] Check the available model, mode and controls.
- [ ] Choose MIDI/audio if exact musical material is important.
- [ ] Define how success will be measured.
- [ ] Save the complete submitted input and settings.

## 17.2 After generation

- [ ] Listen to the full audio, including intro, bridge and final tail.
- [ ] Check the hard acceptance gates first.
- [ ] Verify tempo, meter, key and form if specified.
- [ ] Check instrument presence, roles and balance.
- [ ] Compare lyrics to the reference; review pronunciation and speaker assignments.
- [ ] Assess emotional direction and intended section contrast.
- [ ] Assess quality and coherence independently of adherence.
- [ ] Compare all candidates, not just the most polished one.
- [ ] Choose the smallest useful revision or editing operation.
- [ ] Verify exact delivery duration and loudness after editing.
- [ ] Archive the accepted version and its provenance.

## 17.3 Compact universal fill-in template

```text
STYLE:
[Primary genre / era], [target pulse and meter], [groove].
[Harmonic or melodic language if important].
[Instrument 1 + role]; [instrument 2 + role]; [other essential parts].
[Vocal language, register, timbre and delivery OR instrumental-only].
[Emotional character and section changes].
[Production space, density, dynamics and tonal character].
[Ending behavior if important].

LYRICS (if applicable):
[Verse]
<actual words>
[Chorus]
<actual words>
[Bridge]
<actual words>
[Final Chorus]
<actual words>

EXCLUDE (if available):
[Specific unwanted sounds or styles, without conflicting with Style].

CONTROLS:
[Actual model and mode]; [available relevant settings].

ACCEPTANCE:
[Observable required outcomes and tolerances].

POST-PRODUCTION:
[Exact notes, durations, alignment, mix or delivery targets requiring
verification or editing].
```

## 17.4 One-page operating principle

1. Describe the music as a producer would describe a performance, not as a programmer would call a deterministic function.
2. Replace vague affective and quality language with compatible, observable musical characteristics.
3. Separate composition, performance, arrangement, production and final delivery specifications.
4. Use the interface's distinct fields and controls for their intended functions.
5. Prefer structured musical references when text cannot specify exact events.
6. Evaluate the generated recording rather than assuming the prompt has been obeyed.
7. Change one meaningful variable at a time when diagnosing failure.
8. Preserve successful material and use local editing when possible.
9. Treat every new model version as a changed experimental condition.
10. Know when to stop prompting and start editing.

---

# 18. References

The references below were consulted through public web documentation, abstracts or available article text on 2026-12-09. The document uses inline identifiers for source traceability. Official documentation establishes advertised functionality; independent research and standard audio/music references supply context. Some research access was limited to abstracts or public records, so no claims are made about uninspected details of those papers. The worked examples and proposed experimental protocols are independently authored, not quotations from these sources.

## 18.1 Official Suno documentation

- **D1.** Suno. *Introducing v6* (September 9, 2026). [Release notes](https://suno.com/release-notes/introducing-v6).
- **D2.** Suno Help Center. *What's new in v6?* (September 9, 2026). [Documentation](https://help.suno.com/en/articles/13924801).
- **D3.** Suno Help Center. *v6 FAQ.* [Documentation](https://help.suno.com/en/articles/13924481). Model retirement, references, Variety, Max Mode and current creation workflows.
- **D4.** Suno Help Center. *Can I use my own lyrics?* [Documentation](https://help.suno.com/en/articles/2415873).
- **D5.** Suno. *Lyrics improvements on Web* (July 9, 2026). [Release notes](https://suno.com/release-notes/lyrics-improvements-on-web).
- **D6.** Suno Help Center. *How do I exclude elements of a song?* [Documentation](https://help.suno.com/en/articles/3161921).
- **D7.** Suno Help Center. *Music Glossary for Suno.* [Documentation](https://help.suno.com/en/articles/9010177).
- **D8.** Suno Help Center. *Can I choose the gender of the singer in my song?* [Documentation](https://help.suno.com/en/articles/10153473).
- **D9.** Suno Help Center. *How to Use: Creative Sliders* (June 3, 2025; legacy controls may differ from current UI). [Documentation](https://help.suno.com/en/articles/6141377).
- **D10.** Suno Help Center. *Using MIDI files in Create* (November 4, 2026). [Documentation](https://help.suno.com/en/articles/14594177).
- **D11.** Suno Help Center. *Can I replace a section of a song?* [Documentation](https://help.suno.com/en/articles/3271873).
- **D12.** Suno Help Center. *How do I make my song longer?* [Documentation](https://help.suno.com/en/articles/2409601).
- **D13.** Suno Help Center. *What is a Cover?* [Documentation](https://help.suno.com/en/articles/2872257).
- **D14.** Suno Help Center. *Introducing Suno Studio 2.0.* [Documentation](https://help.suno.com/en/articles/13670529).
- **D15.** Suno Help Center. *Do I have the copyrights to songs I made?* [Documentation](https://help.suno.com/en/articles/2746945).
- **D16.** Suno Help Center. *What rights do I have with a paid subscription?* [Documentation](https://help.suno.com/en/articles/9601665-what-rights-do-i-have-with-a-paid-subscription).
- **D17.** Suno Help Center. *Does Suno moderate songs?* [Documentation](https://help.suno.com/en/articles/3198209). See also [Terms of Service](https://suno.com/terms) for governing terms.
- **D18.** Suno Help Center. *What is Suno MCP?* (November 18, 2026). [Documentation](https://help.suno.com/en/articles/14551361).
- **Additional product resources:** [Current Models: v6](https://help.suno.com/en/articles/13924737); [Song Editor](https://help.suno.com/en/articles/6141505); [Voices FAQ](https://help.suno.com/en/articles/11362433); [Audio Uploads](https://help.suno.com/en/articles/6141569); [Suno release notes](https://suno.com/release-notes).

## 18.2 Scientific literature

- **R1.** Choi et al. (2025). *Understanding the Potentials and Limitations of Prompt-based Music Generative AI.* Proceedings of CHI 2025. [DOI: 10.1145/3706598.3713762](https://doi.org/10.1145/3706598.3713762); [institutional record](https://scholar.gist.ac.kr/handle/local/31492). Human-computer interaction research; predates v6.
- **R2.** *Data-Driven Analysis of Text-Conditioned AI-Generated Music: A Case Study with Suno and Udio.* Transactions of the International Society for Music Information Retrieval (2026). [DOI: 10.5334/tismir.273](https://doi.org/10.5334/tismir.273); [2025 preprint](https://arxiv.org/abs/2509.11824). Observational analysis of 2024 user data.
- **R3.** *Prompt Engineering for AI Music Creation Learning: Application and Analysis Using SUNO AI.* Korean Journal of Research in Music Education, 54(3), 95–112 (2025). [Article record and abstract](https://scholar.kyobobook.co.kr/article/detail/4050071523793). Exploratory variable-based study; not a current model benchmark.
- **R4.** *Assessing the Alignment of Valence and Arousal between Text Prompts and the Resulting AI-Generated Music* (2025). [Research record](https://zenodo.org/records/16589528). Analysis of text/audio affect alignment in Suno and Udio.
- **R5.** *A study on the emotional accuracy of generative AI music from the perspective of the “Emotion Wheel” theory* (2026). [Full-text article](https://pmc.ncbi.nlm.nih.gov/articles/PMC13423637/). Uses selected material generated with Suno V3; the candidate screening is important to interpretation.
- **R6.** Agostinelli et al. (2023). *MusicLM: Generating Music From Text.* [arXiv:2301.11325](https://arxiv.org/abs/2301.11325). Text-to-music conditioning and MusicCaps; not Suno's architecture.
- **R7.** Copet et al. (2023). *Simple and Controllable Music Generation.* [arXiv:2306.05284](https://arxiv.org/abs/2306.05284). MusicGen and evaluation of text/melody conditioning; not Suno's architecture.
- **R8.** Lerch, Arthur, Bryan-Kinns, Ford, Sun, and Vinay (2025). *Survey on the Evaluation of Generative Models in Music.* [DOI: 10.1145/3769106](https://doi.org/10.1145/3769106). Background on multidimensional evaluation.
- **R9.** *Measuring Audio Prompt Adherence with Distribution-based Embedding Distances* (2024). [arXiv:2404.00775](https://arxiv.org/abs/2404.00775). Background on audio-conditioned adherence measures.
- **R10.** Russell, J. A. (1980). *A circumplex model of affect.* Journal of Personality and Social Psychology, 39(6), 1161–1178. [DOI: 10.1037/h0077714](https://doi.org/10.1037/h0077714). General psychological framework; not a Suno study.
- **Further exploratory research:** *Text-to-music Generation via Structured Captions AND Interpretable Evaluation* (2026), [arXiv:2611.00685](https://arxiv.org/abs/2611.00685); *Rubric-Based Optimization for Text-to-Music Generation* (2026), [arXiv:2610.03589](https://arxiv.org/abs/2610.03589). These preprints concern other research systems and are not evidence of Suno's internal implementation or a guaranteed prompt recipe.

## 18.3 Technical analysis references

- **T1.** [librosa documentation](https://librosa.org/doc/latest/index.html): beat tracking, chroma features and other audio analysis tools.
- **T2.** [pyloudnorm project](https://github.com/csteinmetz1/pyloudnorm): loudness measurement implementation based on ITU-R BS.1770.
- **T3.** [ITU-R BS.1770 recommendation family](https://www.itu.int/rec/R-REC-BS.1770): algorithms for measuring audio programme loudness and true-peak audio level. Select the version relevant to the delivery specification.

---

**Final principle:** A well-engineered prompt narrows the space of plausible musical outputs; it does not convert a generative audio model into a deterministic sequencer. The most reliable workflow combines precise musical language, explicit priorities, suitable reference inputs, repeatable listening and measurement, and targeted editing.
