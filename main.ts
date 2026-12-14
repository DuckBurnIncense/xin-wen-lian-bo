import { readFileSync, writeFileSync } from 'node:fs';
import path from "node:path";

import pLimit from 'p-limit';

import { getNewsTitleAndMainContent, getNewsAbstract, getNewsLinks } from "./xwlb";
import { buildTable } from "./build-readme-table";
import { buildNewsMarkdown } from "./build-news-md";
import { getDate, isNumber, parseDate } from "./utils";

import type { CatalogueJson, DailyNews } from "./types";

// 从命令行获取日期
if (process.argv.length > 3) throw "不支持的命令行参数";
let inputedDate: number | false = false;
if (process.argv.length == 3) {
  inputedDate = Number(process.argv[2]);
  if (!isNumber(inputedDate)) throw "输入的日期不是数字";
  if (!parseDate(inputedDate)) throw "输入的日期不合法";
}

/** 待获取新闻的日期 */
const DATE = inputedDate || getDate();

/** /news 目录 */
const NEWS_PATH = path.join(import.meta.dirname, 'news');
/** /news/YYYYMMDD.md 文件 */
const NEWS_MD_PATH = path.join(NEWS_PATH, DATE + '.md');
/** /README.md 文件 */
const README_PATH = path.join(import.meta.dirname, 'README.md');
/** /news/catalogue.json 文件 */
const CATALOGUE_JSON_PATH = path.join(NEWS_PATH, 'catalogue.json');

/** fs.readFileSync 和 fs.writeFileSync 相关选项 */
const FS_OPTIONS: { encoding: BufferEncoding } = { encoding: 'utf-8' };

console.log("待获取的新闻联播日期", DATE);
console.log("文件路径：")
console.log("/news 目录：", NEWS_PATH);
console.log("/news/YYYYMMDD.md 文件：", NEWS_MD_PATH);
console.log("/README.md 文件", README_PATH);
console.log("/news/catalogue.json 文件", CATALOGUE_JSON_PATH);
console.log("FS 选项", FS_OPTIONS);

/** 当前时间戳 */
const currentTimestamp = new Date().getTime();
console.log("当前时间戳", currentTimestamp);

// 获得新闻列表
const newsLinks = await getNewsLinks(DATE);
console.log("本期新闻联播新闻数量", newsLinks.newsLinks.length);

// 获得本期新闻联播的摘要
const abstract = await getNewsAbstract(newsLinks.abstractLink);

console.log("新闻摘要获取完成");

/** 本期新闻 */
let news: DailyNews = {
  date: DATE,
  abstract,
  news: []
}
// 最多同时 3 个请求
const limit = pLimit(3);
// 获取所有新闻
news.news = await Promise.all(
  newsLinks.newsLinks.map((url) => limit(() => getNewsTitleAndMainContent(url)))
);

console.log("所有新闻获取完成");

// 更新 news/YYYYMMDD.md
const newsMarkdown = buildNewsMarkdown(news, currentTimestamp);
writeFileSync(NEWS_MD_PATH, newsMarkdown, FS_OPTIONS);

console.log("已更新", NEWS_MD_PATH);

// 获取目前的 catalogue.json
const catalogueJsonRaw = readFileSync(CATALOGUE_JSON_PATH, FS_OPTIONS);
let catalogueJson: CatalogueJson = JSON.parse(catalogueJsonRaw);
// 更新 catalogue.json
catalogueJson.unshift({
  date: DATE,
  abstract,
});
writeFileSync(CATALOGUE_JSON_PATH, JSON.stringify(catalogueJson), FS_OPTIONS);

console.log("已更新", CATALOGUE_JSON_PATH);

// 获取所有日期
let dates: number[] = catalogueJson.map(({date}) => Number(date));
// 构建 README 表格
const readmeTable = buildTable(dates);
// 更新 README.md
const readme = readFileSync(README_PATH, FS_OPTIONS);
const updatedReadme = readme.replace(
  /(<!-- MENU BELOW -->)[\s\S]*?(<!-- MENU ABOVE -->)/,
  (_, start, end) => `${start}\n${readmeTable}\n${end}`
);
writeFileSync(README_PATH, updatedReadme, FS_OPTIONS);

console.log("已更新", README_PATH);

console.log(`更新 ${DATE} 完成`);
