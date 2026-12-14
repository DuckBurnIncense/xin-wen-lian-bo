import type { DailyNews } from "./types";

/**
 * 构建新闻 Markdown
 * @param news 新闻
 * @returns 构建成功后的 markdown
 */
const buildNewsMarkdown = (news: DailyNews, currentTimestamp: number) => {
  let newsMarkdown = '';
  // FIXME: 存在 XSS 注入风险
  news.news.forEach(({ title, content, link }) => {
    newsMarkdown += `### ${title}\n\n${content}\n\n[查看原文](${link})\n\n`;
  });
  return `# 《新闻联播》 (${news.date})

## 新闻摘要

${news.abstract}

## 详细新闻

${newsMarkdown}

---

(更新时间戳: ${currentTimestamp})

`;
}

export {
  buildNewsMarkdown,
}