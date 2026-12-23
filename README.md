# DuraMark-Diff

**DuraMark-Diff: Informed Watermarking of Synthesized Speech Using Duration Differences**

This repository hosts the listening examples for our paper. The demo contains **45 WAV clips in 18 matched sets**. Each set uses the same sentence so you can compare timing, rhythm, and naturalness across versions.

[Download all audio and transcripts](audio-samples.zip) · [Browse individual WAV files](audio/) · [View the method diagram](assets/method.png)

## Listening guide

Open the demo on GitHub Pages or follow the [local preview instructions](#local-preview). Select **Play pair** or **Play all** to hear the versions in order. Select a point on a waveform to seek within a clip.

| Comparison | Language | Versions in each set |
| --- | --- | --- |
| FastSpeech 2, single-speaker | English | Unwatermarked, DuraMark-Diff |
| FastSpeech 2, multi-speaker | English | Unwatermarked, DuraMark-Diff |
| NaturalSpeech 2 | English | Unwatermarked, DuraMark-Diff |
| ELLA-V | English | Unwatermarked, DuraMark-Diff |
| DuraMark backbone, AISHELL-3 | Mandarin | Unwatermarked reference, DuraMark, DuraMark-Diff |
| Watermarking baselines | English | Natural recording, AudioSeal, Timbre, NeuMark |

The clips retain their original sample rates and recording levels. NaturalSpeech 2 is quieter than the other systems. Each waveform fills its own player, so use the duration labels to compare clip lengths.

## How DuraMark-Diff works

During synthesis, DuraMark-Diff embeds a message by lengthening or shortening speech units. The four English synthesis configurations use phonemes. The Mandarin comparison uses syllables.

Detection requires a saved unwatermarked reference and a shared transcript. The detector aligns both recordings to the transcript, measures the duration difference for each unit, and scores how closely those differences match the expected message.

![DuraMark-Diff embedding and detection pipelines, from Figure 1 of the paper](assets/method.png)

## Local preview

From the directory containing `index.html`, run the following command with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000/) in a browser. No build step or additional packages are required.
