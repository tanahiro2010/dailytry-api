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
          { text: "0.2 への移行", link: "/guide/migration-0.2" },
        ],
      },
      {
        text: "API リファレンス",
        items: [
          { text: "DailyTryClient", link: "/api/client" },
          { text: "生徒・お知らせ・統計", link: "/api/student" },
          { text: "授業予定・授業レポート", link: "/api/schedules" },
          { text: "やること", link: "/api/todos" },
          { text: "ゴール・目標", link: "/api/goals" },
          { text: "テスト", link: "/api/exams" },
          { text: "教材・問題検索・ブックマーク", link: "/api/library" },
          { text: "過去問・印刷", link: "/api/past-exams" },
          { text: "AI", link: "/api/ai" },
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
