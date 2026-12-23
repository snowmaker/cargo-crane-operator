# Dock crew · recording handoff

The foreman and the waterside signalman are AI-generated voices. The release includes their recordings. Neither a key nor a voice service is needed in play. We used `gpt-4o-mini-tts` through the [OpenAI speech endpoint](https://developers.openai.com/api/docs/guides/text-to-speech). The foreman (`ash`) speaks with a slightly gravelly East Bay delivery. He stays calm for an amber warning and raises his voice at red. The yacht takes add a little apprehension. The signalman (`onyx`) speaks in short, brisk calls from the waterside lashing platform. Toward him means left. All takes are dry. The mixer supplies the radio band limits, buzzer and squelch.

## Recording log

On 20 December 2026 we recorded 41 takes. On 21 December we recorded 34 additional takes for v2. One extra take of `easyDown_0` was almost silent and was rejected and recorded again. The 75 accepted takes total 210.85 seconds of 24 kHz PCM. The offline encoder checked active level, matched gain with a peak ceiling, trimmed the tails and encoded mono MP3 at 32 kbit/s. The short bearing calls have their lead silence trimmed and up to 16% tighter cadence with pitch preserved. The MP3s total 727,392 bytes before embedding.

The recording tool logs each request before sending it and limits total attempts to 96. Playback is entirely local.

| Take | Spoken caption | Source seconds | MP3 bytes |
| --- | --- | ---: | ---: |
| `clear_0` | Chassis is ready. | 2.00 | 7,392 |
| `clear_1` | Truck’s in position. | 1.65 | 5,664 |
| `clear_2` | All clear on the dock. | 2.25 | 8,448 |
| `seated_0` | Easy… easy… you’re on. | 3.50 | 13,632 |
| `seated_1` | That’ll sit. Go ahead and release. | 3.40 | 13,248 |
| `seated_2` | You’re down. We’ve got it. | 2.60 | 9,312 |
| `pins_0` | You’re on the pins. | 1.75 | 6,432 |
| `pins_1` | Right on the pins. Beautiful. | 3.70 | 13,248 |
| `pins_2` | Dead centre. Nice work up there. | 3.65 | 12,768 |
| `final_0` | Last box. Bring it home. | 3.15 | 12,288 |
| `final_1` | One more box, then we’re clear. | 2.45 | 9,024 |
| `hard_0` | Easy on that chassis. | 2.50 | 10,080 |
| `hard_1` | A little softer next time. | 2.00 | 7,680 |
| `stop_0` | Hold it! Lift clear. | 2.70 | 9,408 |
| `stop_1` | Stop there. Come up a touch. | 2.80 | 10,368 |
| `stop_2` | Watch that corner. Hoist up. | 3.25 | 9,888 |
| `bind_0` | Binding in the guides. Hoist clear before you travel. | 5.65 | 16,800 |
| `scrape_0` | Easy off that side. Let it slide. | 4.70 | 17,664 |
| `scrape_1` | You’re rubbing the stack. Ease away. | 3.15 | 12,384 |
| `wind_0` | Westerly’s picking up. Watch that swing. | 3.70 | 13,824 |
| `wind_1` | Here comes a gust through the Gate. | 2.95 | 11,424 |
| `export_0` | Almonds for the outbound run. Take her up. | 3.35 | 13,440 |
| `export_1` | Export truck’s ready. Up to the cones. | 3.50 | 13,440 |
| `cones_0` | On the cones. Nice and easy. | 3.05 | 11,808 |
| `cones_1` | That one’s down. Release when ready. | 3.20 | 12,192 |
| `arrive_0` | Last truck’s rolling in. Lane one. | 3.70 | 13,056 |
| `arrive_1` | Last truck’s rolling in. Lane two. | 4.45 | 13,152 |
| `arrive_2` | Last truck’s rolling in. Lane three. | 3.80 | 14,592 |
| `cover_0` | That lid catches the wind. Take it slow. | 3.85 | 15,168 |
| `cover_1` | Watch that hatch cover in the breeze. | 3.15 | 9,984 |
| `quay_0` | Cover’s clear. You can go into the hold. | 3.05 | 10,848 |
| `hold_0` | Straight up through the cell guides. | 2.95 | 11,040 |
| `replace_0` | Bring the lid back over the opening. | 2.95 | 10,944 |
| `closed_0` | Hatch is shut. We’re good. | 2.50 | 9,600 |
| `yacht_0` | Easy with that boat. Real gentle now. | 4.85 | 13,536 |
| `yacht_1` | Mind the slings. Don’t rush this one. | 3.60 | 13,632 |
| `yachtDown_0` | She’s down. You had me holding my breath. | 3.50 | 13,536 |
| `heavy_0` | That came down hard. Let’s check it. | 4.10 | 14,592 |
| `fog_0` | Fog’s coming in. Keep an eye on your gauges. | 4.20 | 14,688 |
| `fog_1` | Can’t see the bridge. Use your close camera. | 4.20 | 16,320 |
| `daily_0` | Morning, operator. Fresh manifest for you. | 3.75 | 14,496 |
| `daily_1` | New ship today. Check your move list. | 4.45 | 12,000 |
| `shift_0` | That’s the shift. Nice work, Oakland. | 3.05 | 11,232 |
| `sail_0` | Lines are clear. Safe trip out through the Gate. | 5.10 | 15,648 |
| `watch_0` | Watch your swing. | 2.20 | 8,064 |
| `watch_1` | Watch that swing, operator. | 2.10 | 8,640 |
| `alarm_0` | Whoa, whoa, whoa! Settle it down! | 4.35 | 17,184 |
| `alarm_1` | You’re gonna lose that box! | 2.80 | 9,408 |
| `alarm_2` | Easy! Easy! Get that swing under control! | 3.90 | 15,840 |
| `side_0` | I’m waterside. Toward me is left. | 3.40 | 10,752 |
| `toward_0` | Come toward me. | 1.85 | 5,760 |
| `toward_1` | Bring it my way. | 2.05 | 4,896 |
| `away_0` | Away from me. | 1.35 | 4,416 |
| `away_1` | Go away from me. | 2.20 | 4,896 |
| `toward3_0` | Three metres toward me. | 1.85 | 5,856 |
| `toward2_0` | Two toward me. | 2.10 | 6,432 |
| `toward1_0` | One toward me. | 2.75 | 5,952 |
| `away3_0` | Three metres away from me. | 1.80 | 6,336 |
| `away2_0` | Two away from me. | 1.90 | 6,336 |
| `away1_0` | One away from me. | 1.85 | 5,952 |
| `holdIt_0` | Hold it. | 1.05 | 2,784 |
| `holdIt_1` | Hold there. | 1.70 | 4,320 |
| `downSlow_0` | Down slow. | 2.00 | 5,664 |
| `downSlow_1` | Bring it down slow. | 2.10 | 6,432 |
| `down3_0` | Three metres down. | 1.50 | 5,088 |
| `down2_0` | Two down. | 1.40 | 3,936 |
| `down1_0` | One down. | 1.15 | 4,032 |
| `easyDown_0` | Easy… easy. | 2.05 | 6,528 |
| `easyDown_1` | Just a touch. | 1.60 | 5,376 |
| `stopNow_0` | Stop, stop! | 1.90 | 6,432 |
| `stopNow_1` | Stop right there! | 1.65 | 6,144 |
| `on_0` | You’re on. | 1.00 | 3,168 |
| `on_1` | You’re lined up. | 1.95 | 4,224 |
| `again_0` | Say again? | 2.30 | 3,552 |
| `again_1` | Come again? | 1.25 | 3,072 |

## Assets

[radio-lines.json](../src/radio-lines.json) is the script. [voice.py](../tools/voice.py) is a separately invoked recording tool with a take limit. It checks the local cache before any request. Leave it out of normal build and test commands. [encode-voice.py](../tools/encode-voice.py) produces the included [voice-data.js](../src/voice-data.js) from the WAVs. No need to regenerate speech when rebuilding.

## Mixer and captions

The first gesture creates Web Audio. The arrival take is keyed to the actual lane. Takes for lanes 2 and 3 were added during the daily ship tests. The daily greeting and export calls also check the light and cargo. Clips decode locally, once per take on first use. The voice passes through the production 390 Hz to 2.94 kHz radio path. Each new call cancels the previous take, and restarting cancels pending decodes. A ten-centimetre landing calls up a compliment. A hard touchdown or obstruction takes priority. The caption uses the text of the chosen take and can stay on with the sound muted. Settings identify the generated voices. A short transmission explains the signalman’s position. His estimates arrive with 0.6–1 s of delay. A bank or gust can replace a call with a request to repeat it. Bearings cancel if the direction reverses before transmission.

To inspect calls in a local debug session, listen for `dock-radio` on `window`. Event details include the speaker, cue ID, zero-based take, caption, simulated time and move. `dock-play` also reports the actual decoded duration. After the first gesture, `await __radio.checkTakes()` decodes and measures the whole library. `__radio.setClip(id, audioBuffer)` still replaces a cue for testing. Passing `null` restores the embedded takes.

The browser regression in [radio.mjs](../tests/radio.mjs) exercises local MP3 decoding, playback events, the captions and both mute paths. [audio.mjs](../tests/audio.mjs) checks the stereo mix, level changes, clipping and silence after mute.
