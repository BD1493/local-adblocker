# Local AdBlocker (Manifest V3)

A lightweight, serverless Chrome extension that blocks ads, trackers, and video interruptions locally inside the browser using Chrome's native `declarativeNetRequest` API.

## Features

- **100% Serverless & Private:** All filtering happens locally on your machine with zero external servers.
- **Multi-List Support:** Built for **StevenBlack's Hosts**, **EasyList**, and **EasyPrivacy**.
- **Element Picker:** Manually click and hide any annoying element or banner on any website.
- **Video Ad Interceptor:** Automatically clicks skip buttons and skips unskippable ad segments.
- **Per-Site Whitelisting:** Easily pause and resume protection per domain from the toolbar popup.

## Installation

1. Place your raw list files inside `raw-lists/` (`stevenblack-hosts`, `easylist.txt`, `easyprivacy.txt`).
2. Run `node scripts/convert-lists.js` to build the rules.
3. Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the `extension/` folder.