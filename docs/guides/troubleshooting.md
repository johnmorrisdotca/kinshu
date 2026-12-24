---
title: Troubleshooting
section: troubleshooting
order: 30
description: Why a function returns null, throws, or shows something you did not expect.
---

## `cashBreakdown` returns null

The currency has no checked cash file yet, or the code is not a current currency. Files exist for CAD, USD, JPY, GBP, EUR, THB, KRW and CNY.

## `currency` returns null

The code is not legal tender anywhere now. Old codes such as `FRF` appear only in the history records.

## A RangeError

`toMinor` needs a finite amount, and `breakdown` and `cashRound` need whole numbers of minor units. All three refuse an amount past `Number.MAX_SAFE_INTEGER` minor units. `issuesAt` and `issueStanding` need a date written `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. Check what a reader typed before you pass it on.

## The cash amount differs from the exact amount

That is cash rounding. Show `exactMinor` for card payments and `cashMinor` for cash.

## Two places both use `$`

A symbol is not unique. Show the code beside it.

## A rate is missing

A source that fails is null, and a day on which the sources differ by more than 2% has no snapshot. Read `checks` to see which.
