---
layout: home

hero:
  name: dailytry-api
  text: DAILY TRY の API クライアント
  tagline: DAILY TRY 生徒用サイトのデータを TypeScript から扱うための非公式ライブラリ
  actions:
    - theme: brand
      text: はじめに
      link: /guide/getting-started
    - theme: alt
      text: API リファレンス
      link: /api/client

features:
  - title: ID とパスワードでログイン
    details: サイトと同じ ID とパスワードでログインし、以降のリクエストにトークンを自動で付けます。
  - title: 型付きのメソッド
    details: 生徒情報、やること、学習時間、授業レポート、お知らせを、型の付いたメソッドで取得・更新できます。
  - title: 任意の GraphQL も送れる
    details: 専用メソッドがない操作も request() で送れます。引数の型はスキーマから生成しています。
---

::: warning 非公式のライブラリです
このライブラリは株式会社トライグループとは関係ありません。DAILY TRY の API は公開仕様ではないため、サイトの更新で予告なく動かなくなることがあります。
:::
