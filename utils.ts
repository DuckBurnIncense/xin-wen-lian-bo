/**
 * 判断一个字符串是不是合法 URL
 * @param urlString 待判断的 URL
 * @returns 是否为 URL
 */
const isValidUrl = (urlString: string) => {
  var urlPattern = new RegExp('^(https?:\\/\\/)?'+ // validate protocol
    '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|'+ // validate domain name
    '((\\d{1,3}\\.){3}\\d{1,3}))'+ // validate OR ip (v4) address
    '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*'+ // validate port and path
    '(\\?[;&a-z\\d%_.~+=-]*)?'+ // validate query string
    '(\\#[-a-z\\d_]*)?$','i'); // validate fragment locator
  return !!urlPattern.test(urlString);
}

/**
 * 获取今天 YYYYMMDD 格式的日期
 * @returns YYYYMMDD 格式的日期
 * @example 20260101
 */
const getDate = () => {
  const add0 = (num: number) => num < 10 ? ('0' + num) : num;
  const date = new Date();
  return Number('' + date.getFullYear() + add0(date.getMonth() + 1) + add0(date.getDate()));
}

/**
 * 解析 YYYYMMDD 格式的日期
 * @param str 待解析的日期
 * @returns 年、月、日
 */
const parseDate = (str: number) => {
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(String(str));
  if (!m) return null;

  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);

  // 用 Date 校验真实存在的日期，避免 20261332 这种
  const d = new Date(year, month - 1, day);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
};

/**
 * 判断一个值是否是数字
 * @param v 待判断的值
 * @returns 是否为数字
 */
const isNumber = (v: any): boolean => {
  return typeof v === 'number' && !Number.isNaN(v);
}

export {
  isValidUrl,
  getDate,
  parseDate,
  isNumber,
}
