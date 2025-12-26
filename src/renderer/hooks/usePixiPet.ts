import { ref, onMounted, onBeforeUnmount, type Ref } from 'vue';
import { Application, Assets, Spritesheet, AnimatedSprite, Sprite, Texture, Container } from 'pixi.js';
import type { SpritesheetData } from 'pixi.js';
import { PET_WINDOW_BASE_SIZE } from '../../shared/constants';
import { getActiveFestival } from '../utils/festivalDetector';
import { FALLBACK_FESTIVALS } from '../config/fallbackConfig';
import { createChristmasHatTexture, createNewYearHatTexture } from '../utils/hatGenerator';
import slimeSheetData from '../assets/slime/slime.json';
import slimeTextureUrl from '../assets/slime/slime.png';

/**
 * @file usePixiPet.ts
 * @description
 * 一个 Vue Composition API hook，用于封装 Pixi.js 宠物的渲染和动画逻辑。
 */

/**
 * @interface UsePixiPetResult
 * @description `usePixiPet` hook 的返回值类型。
 * @property {Ref<number>} uiScale - UI 元素的响应式缩放比例。
 */
export interface UsePixiPetResult {
  uiScale: Ref<number>;
}

/**
 * 加载史莱姆的 spritesheet。
 * @returns {Promise<Spritesheet>}
 */
async function loadSlimeSpritesheet(): Promise<Spritesheet> {
  const texture = await Assets.load<Texture>(slimeTextureUrl);
  const sheet = new Spritesheet(texture, slimeSheetData as SpritesheetData);
  await sheet.parse();
  return sheet;
}

/**
 * 管理 Pixi.js 宠物的渲染和动画。
 * @param {Ref<HTMLDivElement | null>} pixiContainer - 用于挂载 canvas 的 DOM 元素。
 * @returns {UsePixiPetResult}
 */
export function usePixiPet(pixiContainer: Ref<HTMLDivElement | null>): UsePixiPetResult {
  let app: Application | null = null;
  let disposed = false;
  const uiScale = ref(1);
  let accessorySprite: Sprite | null = null;
  let activeFestivalConfig = null;
  let resizeHandler: (() => void) | null = null;

  onMounted(async () => {
    const instance = new Application();
    await instance.init({
      backgroundAlpha: 0,
      resizeTo: window,
    });

    if (disposed || !pixiContainer.value) {
      instance.destroy();
      return;
    }

    pixiContainer.value.appendChild(instance.canvas);
    app = instance;
    instance.canvas.classList.add('w-full', 'h-full', 'block');

    const spritesheet = await loadSlimeSpritesheet();

    if (disposed || !app) {
      return;
    }

    const frames = Object.values(spritesheet.textures);
    const slime = new AnimatedSprite(frames);
    slime.anchor.set(0.5);

    // 创建一个容器来包含史莱姆和装备
    const petContainer = new Container();
    petContainer.addChild(slime);

    slime.animationSpeed = 0.03;
    slime.play();

    // 加载节日装备
    try {
      let festivals = FALLBACK_FESTIVALS; // 使用降级配置
      
      // 尝试从 electronAPI 获取配置（如果可用）
      if (window.electronAPI) {
        try {
          const config = await window.electronAPI.getConfig();
          const accessoriesConfig = config.petWindow?.accessories;
          if (accessoriesConfig?.enabled && accessoriesConfig.festivals.length > 0) {
            festivals = accessoriesConfig.festivals;
            console.info('[usePixiPet] 使用来自配置的节日装备');
          }
        } catch (error) {
          console.warn('[usePixiPet] 获取配置失败，使用降级配置', error);
        }
      } else {
        console.info('[usePixiPet] electronAPI 不可用，使用降级配置');
      }

      const activeFestival = getActiveFestival(festivals);

      if (activeFestival) {
        activeFestivalConfig = activeFestival;
        console.info(`[usePixiPet] 激活节日装饰: ${activeFestival.name}`);

        try {
          // 使用 Canvas 生成纹理（避免资源加载问题）
          console.info(`[usePixiPet] 生成装饰纹理: ${activeFestival.id}`);
          
          let canvas: HTMLCanvasElement;
          if (activeFestival.id === 'christmas') {
            canvas = createChristmasHatTexture();
          } else if (activeFestival.id === 'new-year') {
            canvas = createNewYearHatTexture();
          } else {
            throw new Error(`未知的节日 ID: ${activeFestival.id}`);
          }
          
          const accessoryTexture = Texture.from(canvas);
          console.info('[usePixiPet] 装饰纹理生成成功');

          accessorySprite = new Sprite(accessoryTexture);
          accessorySprite.anchor.set(0.5);
          accessorySprite.rotation = activeFestival.rotation ?? 0; // 设置旋转角度
          accessorySprite.zIndex = 10; // 确保在史莱姆之上

          // 设置相对于史莱姆中心的位置
          const offsetX = activeFestivalConfig.position?.x ?? 0;
          const offsetY = activeFestivalConfig.position?.y ?? 0;
          accessorySprite.position.set(offsetX, offsetY);
          accessorySprite.scale.set(activeFestivalConfig.scale ?? 1.0);

          // 将装备添加到容器中（与史莱姆同级）
          petContainer.sortableChildren = true; // 启用 zIndex 排序
          petContainer.addChild(accessorySprite);
          
          // 调试：暴露到 window 方便实时调整
          (window as any).accessorySprite = accessorySprite;
          (window as any).slime = slime;
          console.info('[usePixiPet] 调试提示：可以在 Console 中使用 window.accessorySprite.position.set(x, y) 调整位置');
          
          console.info(`[usePixiPet] 装饰已添加到容器，position: (${offsetX}, ${offsetY}), rotation: ${accessorySprite.rotation}, zIndex: ${accessorySprite.zIndex}`);
        } catch (error) {
          console.warn(`[usePixiPet] 加载装饰资源失败: ${activeFestival.assetPath}`, error);
        }
      } else {
        console.info('[usePixiPet] 当前没有激活的节日装饰');
      }
    } catch (error) {
      console.warn('[usePixiPet] 加载配置或装饰失败', error);
    }

    const applyLayout = () => {
      if (!app) return;
      const scaleX = app.screen.width / PET_WINDOW_BASE_SIZE.WIDTH;
      const scaleY = app.screen.height / PET_WINDOW_BASE_SIZE.HEIGHT;
      const uniform = Math.min(scaleX, scaleY);
      
      // 缩放和定位整个容器
      petContainer.scale.set(uniform);
      petContainer.position.set(app.screen.width / 2, app.screen.height / 2);
      
      uiScale.value = Math.min(1, Math.max(0.7, uniform));

      // 装备在容器中，会自动跟随缩放
    };

    applyLayout();

    // 将容器添加到舞台
    app.stage.addChild(petContainer);

    resizeHandler = () => applyLayout();
    window.addEventListener('resize', resizeHandler);
  });

  onBeforeUnmount(() => {
    disposed = true;
    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
      resizeHandler = null;
    }
    if (app) {
      app.destroy(true, { children: true });
      app = null;
    }
  });

  return {
    uiScale,
  };
}
