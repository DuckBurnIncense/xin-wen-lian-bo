/** 新闻 */
export interface News {
  /** 新闻标题 */
  title: string,
  /** 新闻内容 */
  content: string,
  /** 原文链接 */
  link: string,
}

/** 单日新闻 */
export interface DailyNews {
  /** YYYYMMDD 格式的日期 */
  date: number,
  /** 新闻摘要 */
  abstract: string,
  /** 详细新闻 */
  news: News[],
}

export type CatalogueJson = {
  /** YYYYMMDD 格式的日期 */
  date: number,
  /** 新闻摘要 */
  abstract: string,
}[];
