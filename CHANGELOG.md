# Changelog

All notable changes to this project are written here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- A public demo and documentation site, with an embed page, code for script tags, modules, React, Vue, Svelte, Angular, Node and iframes, tested examples, and guides in English and Japanese. The library is unchanged.

## [0.4.0] - 2026-12-22

### Added

- English, Japanese and French tags and catalogue search for currencies, tender tenures, cash issues, withdrawals and redenominations.

### Documentation

- The README is in English and Japanese.

## [0.3.1] - 2026-12-15

### Fixed

- `kinshu/rates`: `reconcileRates` lets the European Central Bank stand in for each currency on its own: on weekdays after the Bank's last day for that currency, and on any day the Bank printed without that currency. Before, one missing currency at the Bank hid the backup for it.

## [0.3.0] - 2026-12-15

### Added

- `kinshu/rates`: the Bank of Canada's daily averages and the European Central Bank's euro rates, read for any base and quote currencies, with the two-source check (`reconcileRates`) and cross-rate maths. The caller passes the fetcher, so there are no dependencies and no network work of its own.

## [0.2.0] - 2026-12-15

### Added

- `Currency.name.fr`: the French name of every current tender currency, in Canadian French.

## [0.1.0] - 2026-12-11

### Added

- Currency identity: code, name, symbol and minor-unit exponent for every current tender currency.
- `tender` and `currenciesOf`: the places where each currency is legal tender, and the currencies of each place.
- `cashBreakdown`: an amount split into notes and coins, with cash rounding, for the eight currencies with checked cash files.
- History: `tenures`, `redenominations` and `issuesAt`, so a currency's notes and coins can be read for a given year.
- `kinshu/minor`, `kinshu/parts` and `kinshu/breakdown` with no dataset, `kinshu/cash/<code>` per currency, and `kinshu/bitcoin` for places with a primary-source decree.

[Unreleased]: https://github.com/johnmorrisdotca/kinshu/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/johnmorrisdotca/kinshu/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/johnmorrisdotca/kinshu/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/johnmorrisdotca/kinshu/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/johnmorrisdotca/kinshu/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/johnmorrisdotca/kinshu/releases/tag/v0.1.0
