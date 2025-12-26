// 临时方案：在渲染进程中硬编码配置，避免依赖 electronAPI
import type { FestivalAccessory } from '../../shared/configTypes';

export const FALLBACK_FESTIVALS: FestivalAccessory[] = [
  {
    id: 'christmas',
    name: '圣诞节',
    startDate: '12-20',
    endDate: '12-26',
    assetPath: 'accessories/christmas-hat.svg',
    position: { x: -30, y: -160 }, // 根据史莱姆尺寸调整：更靠左上
    scale: 0.4, // 再缩小一点
    rotation: -Math.PI / 4, // 左歪 45 度
    zIndex: 10,
  },
  {
    id: 'new-year',
    name: '新年',
    startDate: '12-27',
    endDate: '01-05',
    assetPath: 'accessories/new-year-hat.svg',
    position: { x: -30, y: -160 },
    scale: 0.4,
    rotation: -Math.PI / 4,
    zIndex: 10,
  },
];
