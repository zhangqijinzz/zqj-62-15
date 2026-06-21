import type { PackingItemTemplate } from '@/types'

export const packingItemTemplates: PackingItemTemplate[] = [
  {
    id: 'p1',
    name: '老家带来的棉被',
    category: '衣物',
    size: 'large',
    memoryPrompts: [
      '这床被子是奶奶一针一线缝的，上面还有她绣的小梅花。每次搬家，妈妈第一件打包的就是它。',
      '冬天裹着这床被子，就能闻到阳光和老家院子的味道。',
    ],
    emoji: '🛏️',
    capacity: 4,
  },
  {
    id: 'p2',
    name: '铁皮文具盒',
    category: '文具',
    size: 'small',
    memoryPrompts: [
      '小学一年级爸爸送的，上面印着变形金刚。掉漆了，开关也松了，但一直舍不得换。',
      '里面藏着第一张三好学生奖状的碎片，还有同桌送的半块橡皮。',
    ],
    emoji: '📐',
    capacity: 1,
  },
  {
    id: 'p3',
    name: '全家福照片',
    category: '纪念品',
    size: 'small',
    memoryPrompts: [
      '五年前在老家拍的，那时候弟弟还没出生，爷爷还在。',
      '照片边角已经卷了，妈妈说下次搬家一定要去塑封一下。',
    ],
    emoji: '🖼️',
    capacity: 1,
  },
  {
    id: 'p4',
    name: '爸爸的工具箱',
    category: '家具',
    size: 'large',
    memoryPrompts: [
      '爸爸是装修工人，这个工具箱走到哪带到哪。他说里面的每一件工具都养活过我们一家人。',
      '小时候我偷偷拿螺丝刀拆玩具，被爸爸发现了也没骂我，只是笑着教我怎么用。',
    ],
    emoji: '🧰',
    capacity: 4,
  },
  {
    id: 'p5',
    name: '校服',
    category: '衣物',
    size: 'medium',
    memoryPrompts: [
      '这是第三套校服了，前两套都短了。妈妈说，能穿校服是福气，说明我在好好上学。',
      '校服袖子上有我画的卡通画，老师说我，但我觉得这样才好看。',
    ],
    emoji: '👕',
    capacity: 2,
  },
  {
    id: 'p6',
    name: '妈妈的菜谱本',
    category: '厨房用品',
    size: 'small',
    memoryPrompts: [
      '厚厚的一本，是妈妈从开始学做饭就记的。每一页都有油渍，还有我小时候乱画的涂鸦。',
      '翻开就能闻到酱油和葱花的味道，那是家的味道。',
    ],
    emoji: '📖',
    capacity: 1,
  },
  {
    id: 'p7',
    name: '旧足球',
    category: '玩具',
    size: 'medium',
    memoryPrompts: [
      '巷口的小伙伴们凑钱买的，五个人轮着踢。皮都踢破了，用透明胶缠了又缠。',
      '每次搬家，我都要先确认足球在不在车上。这是我和朋友们的约定。',
    ],
    emoji: '⚽',
    capacity: 2,
  },
  {
    id: 'p8',
    name: '存钱罐',
    category: '纪念品',
    size: 'small',
    memoryPrompts: [
      '一只陶瓷小猪，已经存了三年了。计划是存够了钱，带奶奶来城里看看。',
      '每天往里放一块钱，有时候是五毛。小猪越来越沉，我的愿望也越来越近。',
    ],
    emoji: '🐷',
    capacity: 1,
  },
  {
    id: 'p9',
    name: '漫画书',
    category: '文具',
    size: 'medium',
    memoryPrompts: [
      '全套《海贼王》，是表哥送我的生日礼物。搬家的时候一本都不能少。',
      '我想成为路飞那样的人，不管在哪里都能交到朋友，都能笑着往前冲。',
    ],
    emoji: '📚',
    capacity: 2,
  },
  {
    id: 'p10',
    name: '小书桌',
    category: '家具',
    size: 'large',
    memoryPrompts: [
      '二手市场五十块钱淘的，抽屉拉不开，三条腿不一样高，但这是我的专属领地。',
      '在这张桌上，我写完了小学六年的作业，也偷偷写过给隔壁班女生的小纸条。',
    ],
    emoji: '🪑',
    capacity: 4,
  },
  {
    id: 'p11',
    name: '玻璃弹珠',
    category: '玩具',
    size: 'small',
    memoryPrompts: [
      '一整罐的弹珠，都是赢来的。最漂亮那颗猫眼，是从巷口大孩子那里赢的，那天我高兴得睡不着觉。',
      '现在没人玩弹珠了，但我还是带着它们。这是我的童年奖杯。',
    ],
    emoji: '🔮',
    capacity: 1,
  },
  {
    id: 'p12',
    name: '电饭煲',
    category: '厨房用品',
    size: 'medium',
    memoryPrompts: [
      '搬了六次家，这个电饭煲跟着我们走了六次。内胆都刮花了，但焖出来的饭还是香。',
      '妈妈说它是家里的老功臣，每次煮好饭都会拍拍它说"辛苦了老伙计"。',
    ],
    emoji: '🍚',
    capacity: 2,
  },
]

export const sizeToCapacity: Record<string, number> = {
  small: 1,
  medium: 2,
  large: 4,
}

export const MAX_CAPACITY = 20
