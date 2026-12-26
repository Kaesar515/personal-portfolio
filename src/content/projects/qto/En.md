## What if taking a note was enough?

I wanted to explore a future in which more of the AI we use runs on the small devices we already carry. A notes app seemed like a useful place to start. When a thought occurs to me, I want to write it down and put my phone away. Having to compose a prompt each time would defeat the point.

I set out to learn Flutter and build an Android app that could pick out tasks, appointments and routines in the background. The work could wait until the phone was ready. The original note had to be there whenever I came back.

## What happens after I put the phone away

Getting a first answer from a language model was a milestone. The part that took much longer was deciding when the model should run, what it should see and when to throw its answer away.

I connected the Flutter app to a pretrained Gemma model through Dart, a C++ bridge and LiteRT-LM. Background notes and an interactive chat share the same local runtime.

### When the phone gets too hot or a note gets too long

When Android reports that the phone is getting too hot, QtO can leave a note in the queue until the device cools down. The next constraint is the context window, the amount of information the model can handle in one request. If the input exceeds that limit, QtO can retry with a smaller version.

### A good answer can arrive too late

If I change a meeting from Friday to Monday while the model is working, even a perfect answer about Friday is out of date. I added a check against the version of the note the model actually read. QtO discards stale results and keeps the original text available.

## From a local experiment to Google Play

I can now save a rough note, return to a set of suggestions and decide which ones to keep. Chat runs on the phone too. Both features work locally once the model is installed.

I tested different prompts on the same notes, checking the language, dates and whether the app could read each response. In October 2026 I repeated the Android build from a separate copy of the source. Both builds succeeded, with 932 Flutter tests passing and two skipped in each run.

Releasing QtO also meant handling interrupted model downloads. The app checks file size and checksum before activating a model. Checking the meaning of its answers is harder. In one test the model supplied an end time I had never written. That’s why a suggested appointment stays editable until I confirm it.
