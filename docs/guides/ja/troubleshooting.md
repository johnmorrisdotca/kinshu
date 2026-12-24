---
title: 困ったとき
section: troubleshooting
order: 30
description: 関数が null を返す、エラーになる、予想と違う結果になるときの確認点です。
---

## `cashBreakdown` が null を返す

その通貨の紙幣と硬貨のデータがまだないか、指定したコードが今使われている通貨のものではありません。データがあるのは、CAD、USD、JPY、GBP、EUR、THB、KRW、CNY です。

## `currency` が null を返す

そのコードは、今どの地域の法定通貨でもありません。`FRF` のような昔のコードは、歴史のデータにだけあります。

## RangeError になる

`toMinor` には有限の数を、`breakdown` と `cashRound` には補助単位の整数を渡してください。三つとも、補助単位で `Number.MAX_SAFE_INTEGER` を超える金額は受け付けません。`issuesAt` と `issueStanding` には、`YYYY`、`YYYY-MM`、`YYYY-MM-DD` の形の日付を渡してください。入力された値は、渡す前に確認してください。

## 現金の金額が正確な金額と違う

現金払いの端数処理です。カード払いには `exactMinor`、現金払いには `cashMinor` を表示してください。

## 二つの通貨が同じ `$` を使う

記号は通貨ごとに違うとは限りません。通貨コードも表示してください。

## レートが出ない

読み込みに失敗した資料は null になります。二つの資料の差が 2% を超える日は、レートが出ません。どちらが原因かは `checks` で確認できます。
