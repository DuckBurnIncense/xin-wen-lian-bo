import { isNumber, parseDate } from "./utils";

/*
最终结构：

<table>
  <tr>
    <td colspan="2"><center><strong>2026 年</strong></center></td>
  </tr>
  <tr>
    <td><strong>1 月</strong></td>
    <td>
      <a href="./news/20260101.md">1 日</a>&nbsp;&nbsp;
    </td>
    ...
  </tr>
  <tr>
    <td><strong>2 月</strong></td>
    <td>
      <a href="./news/20260201.md">1 日</a>&nbsp;&nbsp;
    </td>
  </tr>
  ...
</table>
*/

/**
 * 给 HTML 增加 2 * tab 空格的缩进
 * @param html 要增加缩进的 HTML
 * @param tab 需要缩进几层
 * @returns 增加了缩进的 HTML
 */
function addIndent(html: string, tabs: number = 1) {
  return html.replace(/\r\n?/g, '\n').replace(/^(?=.)/gm, '  '.repeat(tabs));
}

/**
 * 构建年份行
 * @param year 年份
 * @returns 构建好的年份行
 */
function buildYearRow(year: number) {
  if (!isNumber(year)) throw "构建 README: year 必须是数字";
  return `<tr>
  <td colspan="2"><center><strong>${year} 年</strong></center></td>
</tr>`;
}

/**
 * 构建月份行
 * @param month 月份
 * @param newsDates 该月的新闻日，需要按升序排序
 * @returns 构建好的月份行
 */
function buildMonthRow(month: number, newsDates: number[]) {
  if (!isNumber(month)) throw "构建 README: month 必须是数字";
  if (!Array.isArray(newsDates)) throw "构建 README: newsDates 必须是数组";
  // newsDates.sort((a, b) => a - b);
  const days = newsDates.map((date) => {
    if (!isNumber(date)) throw "构建 README: date 必须是数字";
    const dateOfMonth = parseDate(date)?.day;
    if (!dateOfMonth) throw "构建 README: date 解析失败";
    return addIndent(`<a href="./news/${date}.md">${dateOfMonth} 日</a>&nbsp;&nbsp;`, 2);
  }).join('\n');
  return `<tr>
  <td><strong>${month} 月</strong></td>
  <td>
${days}
  </td>
</tr>`;
}

/**
 * 构建新闻表格
 * @param newsDates 所有新闻日期
 */
function buildTable(newsDates: number[]) {
  newsDates.sort((a, b) => a - b);
  let table = "<table>\n";
  // 归类整理所有日期
  let dates: {
    /** 年 */
    [year: number]: {
      /** 月 */
      [month: number]: number[]
    }
  } = {};
  newsDates.forEach(date => {
    let parsedDate = parseDate(date);
    if (parsedDate === null) throw "构建 README: 无法解析 date";
    if (dates[parsedDate.year] === undefined) {
      dates[parsedDate.year] = {};
    }
    if (dates[parsedDate.year][parsedDate.month] === undefined) {
      dates[parsedDate.year][parsedDate.month] = [];
    }
    dates[parsedDate.year][parsedDate.month].push(date);
  });
  const yearKeys = Object.keys(dates).sort((a, b) => Number(b) - Number(a));
  for (const yearKey of yearKeys) {
    const year = Number(yearKey);
    table += addIndent(buildYearRow(year)) + "\n";
    const months = dates[year];
    const monthKeys = Object.keys(months).sort((a, b) => Number(a) - Number(b));
    for (const monthKey of monthKeys) {
      const month = Number(monthKey);
      const days = months[month];
      table += addIndent(buildMonthRow(month, days)) + "\n";
    }
  }
  table += "</table>\n";
  return table;
}

export {
  buildTable,
}
