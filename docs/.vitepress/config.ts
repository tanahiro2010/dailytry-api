import { defineConfig } from "vitepress";

export default defineConfig({
  lang: "ja",
  title: "dailytry-api",
  description: "DAILY TRY 生徒用サイトの非公式 API クライアント",
  base: "/dailytry-api/",
  cleanUrls: true,
  lastUpdated: true,

  themeConfig: {
    nav: [
      { text: "ガイド", link: "/guide/getting-started" },
      { text: "API リファレンス", link: "/api/client" },
      { text: "npm", link: "https://www.npmjs.com/package/dailytry-api" },
    ],

    sidebar: [
      {
        text: "ガイド",
        items: [
          { text: "はじめに", link: "/guide/getting-started" },
          { text: "認証とセッション", link: "/guide/authentication" },
          { text: "任意の GraphQL を送る", link: "/guide/custom-queries" },
          { text: "エラー処理", link: "/guide/errors" },
          { text: "仕組み", link: "/guide/how-it-works" },
        ],
      },
      {
        text: "API リファレンス",
        items: [
          { text: "DailyTryClient", link: "/api/client" },
          { text: "型", link: "/api/types" },
          { text: "エラークラス", link: "/api/errors" },
        ],
      },
    ],

    socialLinks: [{ icon: "github", link: "https://github.com/tanahiro2010/dailytry-api" }],

    editLink: {
      pattern: "https://github.com/tanahiro2010/dailytry-api/edit/main/docs/:path",
      text: "このページを編集する",
    },

    search: { provider: "local" },

    outline: { label: "目次", level: [2, 3] },
    docFooter: { prev: "前のページ", next: "次のページ" },
    lastUpdated: { text: "最終更新" },
    returnToTopLabel: "トップに戻る",
    sidebarMenuLabel: "メニュー",
    darkModeSwitchLabel: "テーマ",

    footer: {
      message: "非公式のライブラリです。株式会社トライグループとは関係ありません。",
    },
  },
});
