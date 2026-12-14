import axios, { AxiosError } from 'axios';
import { JSDOM } from 'jsdom';

import { isValidUrl } from './utils';

import type { News } from './types';


/** 新闻列表 */
interface NewsLinkList {
  /** 内容简介的链接 */
  abstractLink: string,
  /** 各新闻切片的链接 */
  newsLinks: string[]
}

/**
 * 获取新闻列表
 * @param date 当前日期
 * @returns abstract为简介的链接, news为新闻链接数组
 */
async function getNewsLinks(date: number): Promise<NewsLinkList> {
  const url = `http://tv.cctv.com/lm/xwlb/day/${date}.shtml`;
  let response;
  try {
    response = await axios.get<string>(url);
  } catch (err) {
    if (err instanceof AxiosError) {
      console.error("获取新闻列表失败：HTTP 请求失败，",
        "代码：", err.code,
        "，响应状态码：", err.response?.status,
        "，响应状态文字：", err.response?.statusText
      );
    }
    console.error("获取新闻列表失败：HTTP 请求失败", err);
    throw "获取新闻列表失败：HTTP 请求失败";
  }
  const html = response.data;
  /*
  单条新闻的 DOM 结构如下例：
  <li>
    <div class="image">
      <a href="https://tv.cctv.com/2026/11/24/VIDEb0AGksJVxHZRGTjCkgyJ261124.shtml" target="_blank" alt="《新闻联播》 20261124 19:00" title="《新闻联播》 20261124 19:00">
        <img src="//p2.img.cctvpic.com/photoAlbum/vms/standard/img/2026/11/24/VIDEGtsZ2YrJal6XkV4ihicf261124.jpg" alt=""  title="" />
      </a>
      <span>00:30:02</span>
    </div>
    <a href="https://tv.cctv.com/2026/11/24/VIDEb0AGksJVxHZRGTjCkgyJ261124.shtml" target="_blank" alt="《新闻联播》 20261124 19:00" title="《新闻联播》 20261124 19:00">
      <i class="sql0">完整版</i>《新闻联播》 20261124 19:00
    </a>
  </li>
  */
  const fullHtml = `<!DOCTYPE html><html><head></head><body>${html}</body></html>`;
  const dom = new JSDOM(fullHtml);
  const nodes = dom.window.document.querySelectorAll('a');
  var newsLinks: string[] = [];
  nodes.forEach(node => {
    let link = node.href;
    // 极少数情况下会出现 URL 不对，此时直接跳过该新闻
    if (!isValidUrl(link)) return;
    // 一条新闻可能有多个 a，因此需要去重
    if (newsLinks.includes(link)) return;
    newsLinks.push(link);
  });
  // 第一条新闻是完整的半小时新闻联播，剩下的是切片。取第一条的“内容简介”作为当日新闻联播的“内容简介”
  const abstractLink = newsLinks.shift();
  if (abstractLink === undefined) throw "新闻列表获取失败：没有新闻";
  console.log('成功获取新闻列表');
  return {
    abstractLink,
    newsLinks
  }
}

/**
 * 获取新闻摘要 (简介)
 * @param link 新闻的链接
 * @returns 简介内容
 */
async function getNewsAbstract(link: string): Promise<string> {
  let response;
  try {
    response = await axios.get<string>(link);
  } catch (err) {
    console.error("获取新闻简介失败：HTTP 请求失败", err);
    throw "获取新闻简介失败：HTTP 请求失败";
  }
  const html = response.data;
  const dom = new JSDOM(html);
  const abstractDom = dom.window.document.querySelector(
    '#page_body > div.allcontent > div.video18847 > div.playingCon > div.nrjianjie_shadow > div > ul > li:nth-child(1) > p'
  );
  if (abstractDom === null) throw "获取新闻简介失败：简介不存在";
  const abstract = abstractDom.innerHTML.replaceAll('；', "；\n\n").replaceAll('：', "：\n\n");
  console.log('成功获取新闻简介');
  return abstract;
}

/**
 * 获取新闻标题及主要内容
 * @param link 新闻的链接
 * @returns 新闻标题及主要内容
 */
async function getNewsTitleAndMainContent(link: string): Promise<News> {
  let response;
  try {
    response = await axios.get<string>(link);
  } catch (err) {
    console.error("获取新闻标题及主要内容失败：HTTP 请求失败", err);
    throw "获取新闻标题及主要内容失败：HTTP 请求失败";
  }
  const html = response.data;
  const dom = new JSDOM(html);
  const titleDom = dom.window.document.querySelector('#page_body > div.allcontent > div.video18847 > div.playingVideo > div.tit');
  if (titleDom === null) throw "获取新闻标题失败：标题不存在";
  const title = titleDom.innerHTML.replace('[视频]', '');
  const contentDom = dom.window.document.querySelector('#content_area');
  if (contentDom === null) throw "获取新闻主要内容失败：主要内容不存在";
  const content = contentDom.innerHTML;
  console.log('成功获取新闻标题及主要内容', title);
  return {
    title,
    content,
    link,
  };
}

export {
  getNewsTitleAndMainContent,
  getNewsAbstract,
  getNewsLinks,
}