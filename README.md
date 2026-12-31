# Radha Eyes

Krishna in Radha's eyes, painted live with almost 29,000 text characters. Some of them are राधे and कृष्ण. The eyes follow your cursor and blink.

Try it live: https://developerpreetiverma.github.io/radha-eyes/

Made by [@commerce2coding](https://www.instagram.com/commerce2coding/) with Three.js and Vite.

## Run it

You need [Node.js](https://nodejs.org/) 20 or newer.

    npm install
    npm run dev      # http://localhost:5304
    npm run build    # static site in dist/, works on any static host

## Play with it

Move the cursor to light up the painting. Click to send a ripple through the letters. The picture itself is drawn in code, there are no image files.

| To change | Look in |
| --- | --- |
| The painting | `src/art.js` |
| Which characters are used | `src/glyphs.js` |
| Number of characters, light, ripples, blinking | `src/main.js` |

## Credit

The idea came from a reel by [@_design_blaze_](https://www.instagram.com/_design_blaze_/). The code and artwork here were written separately.
