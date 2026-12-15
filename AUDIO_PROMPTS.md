# Stable Audio 用の生成プロンプト

同梱のBGMと効果音10種類は `tools/score.py` で作ったオリジナルのMP3です。Stable Audioではまだ生成していません。以下は差し替え用のプロンプト案です。

## 差し替え手順

1. 生成した音から必要な部分を切り出し、下のファイル名で `audio/` に保存します。効果音は冒頭の無音を取り除きます。BGMは繰り返し再生してつなぎ目を確認してください。
2. `npm run build` を実行します。`dist/audio/assets.json` に追加したファイル名が載っているか確認します。
3. `npm run preview` で配信し、スタートボタンを押して音を確認します。MP3がない場合や読み込めない場合は、その音だけブラウザで合成した予備の音が鳴ります。単体HTMLにも反映するには、ビルド後に `node tools/standalone.js` を実行してください。

## BGM

### bgm.mp3

Instrumental loop for a sunny toy kart race through a fruit orchard. 144 BPM, 4/4, C major. Sixteen bars, 26.667 seconds. Bouncy pizzicato strings, playful syncopated marimba hook, muted trumpet answers, warm short bass notes, crisp light snare and shaker groove. Start on the downbeat, keep steady energy and end on a turnaround that leads directly back to beat one. Bright, clear stereo mix, soft high frequencies, room for UI sounds. No vocals, no intro, no fade.

## 効果音

### count.mp3

A single 0.25 second rounded C5 countdown beep. Short mallet attack with a soft sine body, clean dry tail. One isolated sound only, no background or speech.

### go.mp3

One punchy 0.55 second race start signal. Bright C6 and G6 toy brass notes with a tiny upward pitch flick. Cheerful and distinct from the countdown. No ambience, no speech.

### coin.mp3

One 0.33 second copper coin pickup. Two very short ascending pitched metallic pings, E6 then A6, glinting bell overtone, fast decay, clean and gentle enough for rapid repeats. No background.

### boost.mp3

Single 0.85 second cartoon turbo acceleration. A soft air puff builds into a rising airy whistle and three ascending sparkling synth chirps. Tight dry ending. No music, no speech.

### bump.mp3

One 0.36 second soft collision with a chocolate block. Muted hollow wood knock and a springy downward toy pitch bend, comic rather than harsh. Isolated dry one-shot.

### lap.mp3

One 0.48 second lap marker chime. Three brisk marimba notes in ascending G major, light stereo shimmer, clear short decay, no ambience.

### finish.mp3

A single 1.8 second finish line fanfare in C major. Short upbeat toy trumpet triplet, glockenspiel flourish and a resolved bright final chord. No crowd, no vocals, clean ending.

### drift.mp3

A single 0.85 second toy kart drift on a smooth dry track. Light rubber squeak with a sandy, airy sliding texture. A quick catch at the start, a short playful pitch wobble, then a soft release. Isolated, no engine, no music, no speech.

### spin.mp3

One 0.8 second comic kart spin. A falling rubbery whistle with two quick pitch ripples and a soft stereo swish suggesting one full turn. Fast onset and clean finish, no impact, music or crowd.

### button.mp3

Single soft interface sound, 0.17 seconds. A hollow wooden tap with a small bright upward pluck. Rounded, tactile, dry, quiet enough to sit under a countdown. No music or extra clicks.
