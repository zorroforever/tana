import type { FestivalAccessory } from '../../shared/configTypes';

/**
 * 检测当前日期是否在指定的节日期间。
 * @param {string} startDate - 开始日期，格式 MM-DD。
 * @param {string} endDate - 结束日期，格式 MM-DD。
 * @param {Date} now - 当前日期，默认为今天。
 * @returns {boolean}
 */
export function isInFestivalPeriod(
  startDate: string,
  endDate: string,
  now: Date = new Date()
): boolean {
  const [startMonth, startDay] = startDate.split('-').map(Number);
  const [endMonth, endDay] = endDate.split('-').map(Number);

  if (!startMonth || !startDay || !endMonth || !endDay) {
    console.warn(`[festivalDetector] 无效的日期格式: ${startDate} - ${endDate}`);
    return false;
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  // 构建开始和结束的时间戳（使用当前年份）
  const start = new Date(currentYear, startMonth - 1, startDay, 0, 0, 0, 0);
  const end = new Date(currentYear, endMonth - 1, endDay, 23, 59, 59, 999);
  const current = new Date(currentYear, currentMonth - 1, currentDay, 12, 0, 0, 0);

  // 处理跨年的情况（例如 12-25 到 01-05）
  if (start > end) {
    // 如果当前日期在年末（>= startDate）或在年初（<= endDate）
    return current >= start || current <= end;
  }

  // 常规情况：同一年内
  return current >= start && current <= end;
}

/**
 * 从节日装饰列表中找到当前激活的节日装饰。
 * @param {FestivalAccessory[]} festivals - 节日装饰列表。
 * @param {Date} now - 当前日期，默认为今天。
 * @returns {FestivalAccessory | null} 当前激活的节日装饰，如果没有则返回 null。
 */
export function getActiveFestival(
  festivals: FestivalAccessory[],
  now: Date = new Date()
): FestivalAccessory | null {
  for (const festival of festivals) {
    if (isInFestivalPeriod(festival.startDate, festival.endDate, now)) {
      return festival;
    }
  }
  return null;
}
