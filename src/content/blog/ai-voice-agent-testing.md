---
title: "AI voice agent testing | Appointment confirmation"
description: "See when a second voice request fixes an appointment and when it fails. Compare transcripts, interruptions and 240 scripted confirmation pairings."
focusKeyword: "AI voice agent testing"
publishDate: 2026-12-12
updatedDate: 2026-12-13
relatedHub: "/ai-assistant-setup/"
relatedHubLabel: "Plan an AI receptionist with Joe"
---

## When an interruption changes a booking

Imagine looking at a request for Thursday at five. The caller has already changed it to Monday at ten, but the only time you can see in the transcript is Thursday. Even a careful employee could pick the wrong slot.

In script 09, the two test voices both lost Monday when a second speaker talked over the correction. Change the condition to **Noise** and the requested time comes through in both recordings. A test with a noisy background alone would have missed this failure.

## The result depended on which voice was speaking

Each voice read the same 12 scripts. The other voice supplied a fixed reply during the overlap test.

- **David as the caller** produced the correct final weekday and hour in 10 of 12 overlapping clips.
- **Zira as the caller** produced the correct pair in 1 of 12 overlapping clips.

Both the caller and the interrupting voice change when we switch roles. The length of each recording changes too. These results give us a reason to test both directions. They cannot tell us which voice characteristic caused the difference, or how any group of human callers would fare.

In all 13 failed clips, the time extraction rule found only the original pair. A policy that sends a transcript to a person whenever it contains two different times would have missed every one of those errors.

Even a passing score can hide a problem. Listen for ambiguity when testing your own system. In script 12 with Zira and overlap, the transcript ends with “Friday at 5 and 10.” The rule counted Friday at five as correct because the extra number lacked a weekday. A person might reasonably ask which time the caller wanted.

## How I’d test a receptionist before giving it a calendar

1. Use a test calendar with two open slots. Ask for one and change to the other while the assistant is speaking.
2. Have someone record the intended final time independently. Compare it with the transcript, the assistant’s spoken confirmation and the calendar entry.
3. Reject the wrong time if the assistant reads it back. Check whether it waits for a clear answer, leaves the calendar alone and offers a person when it cannot resolve the change.
4. Repeat with the caller speaking first, then with the assistant speaking first. Check for an extra event left in the old slot.

This experiment stops at a proposed weekday and hour. Confirmation, actual booking and human handoff are separate checks in the [five-call receptionist test](/blog/how-to-test-an-ai-receptionist/). For an office taking requests for multiple addresses, try the [two-property service call](/blog/hvac-answering-service/).

## What the benchmark measures

Software Joe generated 12 fictional appointment changes using Windows David and Zira Desktop. Each original request and correction was synthesized separately at 16 kHz, trimmed and normalized for average signal power. A 400 ms gap separates the two utterances.

**Quiet** leaves the correction alone. **Noise** adds seeded white noise at an 8 dB signal-to-noise ratio during the correction. **Overlap** starts the other voice saying “Okay, I have that time down for you” at the same instant as the correction. The reply uses the same average signal level and ends when either clip ends. The simulated reply creates deliberate overlap. Real conversations have different timing.

The [Whisper base.en model](https://huggingface.co/Systran/faster-whisper-base.en) ran locally through [faster-whisper](https://github.com/SYSTRAN/faster-whisper) 1.2.1 on a CPU with int8 computation. Each clip was transcribed independently in English with beam size five and temperature zero. The script converts digits 1 through 12 to words and takes the last recognized weekday and hour pair. A missing pair counts as a miss. The score ignores punctuation, minutes, dates and AM or PM.

These 72 clips reuse 12 scripts. They do not measure live call quality, accents, phone compression or commercial receptionist performance. The recognizer and the rule together determine the result.

## Reproduce the scores

Download the [results](/voice-test.csv) and [Python file](/voice-test.py.txt) into one folder. Save the code as `voice.py` and run `python voice.py --verify` to score the recorded transcripts without a model. For a fresh audio run, use a separate folder and the Windows instructions at the top of the file. The CSV includes the hash of each input waveform. Installed voices and model versions can change the output.

Joe Fernandez, [AI voice agent testing](/blog/ai-voice-agent-testing/), Software Joe, December 12, 2026. [Research library and corrections](/research/).
