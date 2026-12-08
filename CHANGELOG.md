# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- The installed app checks for a new version when it opens, when it comes back to the foreground and every 30 minutes, and offers to reload.

## [1.1.1] - 2026-12-08

### Changed
- Date Mode only accepts real days for the chosen month (1–29 for February, so Feb 29 can be encoded).
- In Date Mode, the + and − buttons roll over into the next or previous month, and from Dec 31 to Jan 1.
- On phones (screens up to 600px wide), the number and date inputs and their buttons are about 25% smaller.

## [1.1.0] - 2026-12-08

### Added
- Date Mode: encode a month and day, with H and W opening months 11 and 12.
- The app can be installed on Android from Chrome, with home-screen icons, and opens offline.
- Increment and decrement buttons on the digit input.
- Notes on plurals and past tense in the bookend system explanation.
- "British English" checkbox for vowel mapping.

### Fixed
- Words ending in "ss" are no longer mistaken for plurals.

## [1.0.3] - 2026-12-04

### Added
- The version number is synced across the project at build time.
- Pressing Enter dismisses the on-screen keyboard.
- Link preview when sharing the app, including a fix for apps with a size limit.

## [1.0.1] - 2026-12-04

### Added
- The app version is shown in the UI.
- GitHub Actions workflow that publishes the app to GitHub Pages, with build and deploy as separate jobs.
- Checkbox to show only nouns.
- Improved explanation of the system, with better examples.
- Original data sources and the scripts used to process them.

## [0.0.0] - 2026-12-04

### Added
- Initial release.
