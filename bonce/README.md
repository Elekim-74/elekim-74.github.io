# Bonce

A free, ad-free forehead guessing game for family and friends. No ads, no accounts, no limits on games, no network use once loaded. Built 25/12/2026.

## How to play
1. Pick a theme (12 themes of 60 words each, Mix It Up, or your own "My Words").
2. Turn the phone sideways and hold it to your forehead, screen facing out.
3. Your crew describes the word without saying it.
4. Nod down (screen to the floor) = got it. Tip your head back (screen to the ceiling) = pass.
   Bring the phone back upright between words. The Pass and Got it buttons always work too.
5. After 60 seconds you get the score, the number passed, the average and fastest time, and every word in order with its result and seconds.

Sounds: a ding for got it, a buzzer for pass and a bell rung three times when time is up. They are made in code (no sound files), so they work offline. Tap the speaker button on the game screen to mute, or use Settings > Test sounds to check the volume. They follow the phone's media volume.

Settings: 30, 60, 90 or 120 second rounds; tilt on/off; sounds on/off; buzz on/off (Android only).

## Files
- index.html, style.css, app.js: screens, controls and sounds
- game.js: rounds, timing, results and the tilt detector
- words.js: the word lists (written for this app)
- sw.js, manifest.webmanifest, icons/: install to home screen and work offline

## Where tilt works
- Needs a real https web address (for example GitHub Pages). iPhone asks "Allow motion" the first time you press Start.
- Inside the claude.ai preview, tilt is blocked by the preview frame. Use the buttons there.

## Licence
MIT. Word lists and design are original to this app.
