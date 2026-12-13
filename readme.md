# Feeds for TikTok

Source code of the [Feeds for TikTok](https://wordpress.org/plugins/b-tiktok-feed/) WordPress plugin (slug `b-tiktok-feed`): a block that shows your TikTok profile and videos.

- `index.php`, `includes/`: the PHP side (block registration, TikTok API, admin page).
- `src/`: the readable source of the block, the front-end script and the admin page.
- `build/`: what `npm run build` writes from `src/`. WordPress loads these files.

## Build

Node.js 20 or newer.

1. Clone this repository into a folder named `b-tiktok-feed`, and [bpl-tools](https://github.com/bPlugins/bpl-tools) at tag `v2.3.0` into a folder named `bpl-tools` next to it:

   ```sh
   git clone https://github.com/bPlugins/b-tiktok-feeds.git b-tiktok-feed
   git clone --branch v2.3.0 https://github.com/bPlugins/bpl-tools.git bpl-tools
   ```

2. Install and build:

   ```sh
   cd bpl-tools && npm install --omit=dev --legacy-peer-deps && cd ..
   cd b-tiktok-feed && npm install --legacy-peer-deps && npm run build
   ```

`npm start` rebuilds on every change. `npm run zip` builds and writes `b-tiktok-feed.zip`.

## License

GPLv3 or later.
