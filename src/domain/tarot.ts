export type Arcana = "major" | "minor";
export type Suit = "wands" | "cups" | "swords" | "pentacles" | null;

export interface TarotCard {
  id: string;
  name: string;
  englishName: string;
  arcana: Arcana;
  suit: Suit;
  element: string;
  keywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  beginnerMeaning: string;
  advice: string;
}

export interface SpreadPosition {
  label: string;
  meaning: string;
}

export interface Spread {
  id: string;
  name: string;
  description: string;
  cardCount: number;
  positions: SpreadPosition[];
  recommendedFor: string[];
  recommendationRules: string[];
}

export interface DeckStyle {
  id: string;
  name: string;
  description: string;
}

const majorCards: Array<[string, string, string[], string]> = [
  ["the-fool", "愚者", ["开始", "信任", "冒险"], "放下过度控制，允许自己用轻盈的方式开始。"],
  ["the-magician", "魔术师", ["行动", "资源", "创造"], "你已经拥有可用资源，关键是把想法落到行动。"],
  ["the-high-priestess", "女祭司", ["直觉", "沉静", "秘密"], "先听见内在声音，不急着对外证明。"],
  ["the-empress", "皇后", ["滋养", "丰盛", "照顾"], "照顾关系和身体，也让计划得到耐心滋养。"],
  ["the-emperor", "皇帝", ["秩序", "边界", "责任"], "建立清楚边界和规则，事情会更稳定。"],
  ["the-hierophant", "教皇", ["传统", "学习", "指导"], "向可靠经验学习，但保留自己的判断。"],
  ["the-lovers", "恋人", ["选择", "关系", "价值"], "重要选择需要回到真实价值和互相尊重。"],
  ["the-chariot", "战车", ["推进", "意志", "整合"], "把分散力量聚拢，朝一个方向推进。"],
  ["strength", "力量", ["温柔", "勇气", "耐心"], "真正的力量来自稳定和温和，而不是硬碰硬。"],
  ["the-hermit", "隐士", ["独处", "洞察", "寻找"], "留出安静空间，你会更清楚自己要什么。"],
  ["wheel-of-fortune", "命运之轮", ["变化", "周期", "转折"], "局势正在变化，顺势调整比执着更有用。"],
  ["justice", "正义", ["公平", "事实", "决定"], "回到事实和责任，做出平衡的判断。"],
  ["the-hanged-man", "倒吊人", ["暂停", "换角度", "等待"], "暂缓推进，从另一个角度看问题。"],
  ["death", "死神", ["结束", "更新", "释放"], "某个阶段需要结束，新的空间才会出现。"],
  ["temperance", "节制", ["调和", "疗愈", "平衡"], "用渐进的方式调和差异，不必急于一步到位。"],
  ["the-devil", "恶魔", ["束缚", "欲望", "依赖"], "看见让你失去自由的模式，然后逐步松开。"],
  ["the-tower", "高塔", ["打破", "真相", "重建"], "旧结构被动摇，先处理真实问题再重建。"],
  ["the-star", "星星", ["希望", "疗愈", "指引"], "给自己恢复的时间，微小希望会重新出现。"],
  ["the-moon", "月亮", ["迷雾", "情绪", "潜意识"], "信息还不完全清楚，先辨认情绪和假设。"],
  ["the-sun", "太阳", ["明朗", "快乐", "活力"], "清楚表达和开放行动会带来更明亮的结果。"],
  ["judgement", "审判", ["觉醒", "复盘", "召唤"], "复盘过去经验，回应更深层的成长召唤。"],
  ["the-world", "世界", ["完成", "整合", "成就"], "一个周期接近完成，把收获整合成下一步。"]
];

const suitProfiles: Record<Exclude<Suit, null>, { name: string; element: string; theme: string }> = {
  wands: { name: "权杖", element: "火", theme: "行动、热情与创造力" },
  cups: { name: "圣杯", element: "水", theme: "情感、关系与直觉" },
  swords: { name: "宝剑", element: "风", theme: "想法、沟通与判断" },
  pentacles: { name: "星币", element: "土", theme: "现实、资源与稳定" }
};

const rankProfiles = [
  ["ace", "王牌", "新的种子", "一个新的可能正在形成，先给它空间。"],
  ["two", "二", "平衡与选择", "比较选项时，注意真实需求而不是表面得失。"],
  ["three", "三", "协作与扩展", "让想法被看见，寻找可以合作的人。"],
  ["four", "四", "结构与停留", "稳定很重要，但不要把安全感变成停滞。"],
  ["five", "五", "冲突与调整", "问题暴露出来后，才有机会重新调整。"],
  ["six", "六", "修复与支持", "接受支持，也把善意具体表达出来。"],
  ["seven", "七", "挑战与坚持", "保持判断力，不要被短期阻力带偏。"],
  ["eight", "八", "推进与练习", "持续练习和清晰节奏会带来进展。"],
  ["nine", "九", "临近完成", "你已经走了很远，下一步需要照顾精力。"],
  ["ten", "十", "阶段结果", "看见当前阶段的结果，并决定什么该延续。"],
  ["page", "侍从", "学习与消息", "保持新手心态，用小实验打开局面。"],
  ["knight", "骑士", "推进与追求", "行动前确认方向，避免只凭冲动前进。"],
  ["queen", "王后", "成熟接纳", "用稳定、细腻的方式回应人和事。"],
  ["king", "国王", "掌控与领导", "承担责任，把经验转化成清楚决策。"]
] as const;

export const tarotCards: TarotCard[] = [
  ...majorCards.map<TarotCard>(([id, name, keywords, advice]) => ({
    id,
    name,
    englishName: id.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join(" "),
    arcana: "major",
    suit: null,
    element: "灵性",
    keywords,
    uprightMeaning: `${name}提示一个重要的成长主题：${advice}`,
    reversedMeaning: `${name}逆位提醒你留意拖延、过度防御或对这个主题的误解。`,
    beginnerMeaning: `${name}通常象征人生旅程中的一个关键课题。`,
    advice
  })),
  ...Object.entries(suitProfiles).flatMap(([suit, profile]) =>
    rankProfiles.map<TarotCard>(([rankId, rankName, keyword, advice]) => ({
      id: `${rankId}-of-${suit}`,
      name: `${profile.name}${rankName}`,
      englishName: `${rankId[0].toUpperCase() + rankId.slice(1)} of ${profile.name}`,
      arcana: "minor",
      suit: suit as Exclude<Suit, null>,
      element: profile.element,
      keywords: [keyword, profile.theme],
      uprightMeaning: `${profile.name}${rankName}把重点放在${profile.theme}。${advice}`,
      reversedMeaning: `${profile.name}${rankName}逆位提示这个领域可能有阻塞、过度或尚未成熟的表达。`,
      beginnerMeaning: `这张牌把“${keyword}”放进${profile.theme}的现实情境里。`,
      advice
    }))
  )
];

export const spreads: Spread[] = [
  {
    id: "single-card",
    name: "单张指引",
    description: "适合快速获得一个温和提醒。",
    cardCount: 1,
    positions: [{ label: "此刻的提醒", meaning: "当前最值得留意的主题。" }],
    recommendedFor: ["日常提醒", "简单反思"],
    recommendationRules: ["短问题", "一般问题"]
  },
  {
    id: "past-present-future",
    name: "过去 / 现在 / 未来",
    description: "适合理解一件事的发展脉络。",
    cardCount: 3,
    positions: [
      { label: "过去", meaning: "已经影响当前局面的背景。" },
      { label: "现在", meaning: "当下最核心的状态。" },
      { label: "未来", meaning: "如果按当前趋势前进，值得准备的方向。" }
    ],
    recommendedFor: ["时间线", "整体趋势"],
    recommendationRules: ["过去", "现在", "未来", "发展"]
  },
  {
    id: "relationship",
    name: "关系牌阵",
    description: "适合爱情、人际、合作和沟通问题。",
    cardCount: 4,
    positions: [
      { label: "你的状态", meaning: "你在这段关系中的感受和需求。" },
      { label: "对方或关系能量", meaning: "另一方或关系本身呈现的主题。" },
      { label: "阻碍", meaning: "目前让关系卡住的模式。" },
      { label: "建议", meaning: "更温和有效的相处方向。" }
    ],
    recommendedFor: ["爱情", "人际", "合作"],
    recommendationRules: ["恋爱", "伴侣", "关系", "沟通"]
  },
  {
    id: "career-study",
    name: "事业 / 学习牌阵",
    description: "适合工作、考试、项目和成长决策。",
    cardCount: 4,
    positions: [
      { label: "当前基础", meaning: "你现在能依靠的资源。" },
      { label: "挑战", meaning: "需要正视的压力或限制。" },
      { label: "机会", meaning: "可以主动争取的空间。" },
      { label: "下一步", meaning: "最务实的推进方式。" }
    ],
    recommendedFor: ["工作", "学习", "项目"],
    recommendationRules: ["工作", "项目", "考试", "职业"]
  },
  {
    id: "choice-advice",
    name: "选择建议牌阵",
    description: "适合 A/B 选择和是否行动的问题。",
    cardCount: 3,
    positions: [
      { label: "选项 A", meaning: "第一个选择的主要能量和代价。" },
      { label: "选项 B", meaning: "第二个选择的主要能量和代价。" },
      { label: "决策提醒", meaning: "做选择前最应该回到的原则。" }
    ],
    recommendedFor: ["A/B 选择", "是否行动"],
    recommendationRules: ["A or B", "选择", "应该", "还是"]
  }
];

export const deckStyles: DeckStyle[] = [
  {
    id: "classic-rider-waite",
    name: "经典 Rider-Waite",
    description: "最适合新手的经典象征体系。"
  },
  {
    id: "modern-healing",
    name: "现代疗愈",
    description: "柔和、支持性的现代插画氛围。"
  },
  {
    id: "moon-stars-ritual",
    name: "月亮星图仪式",
    description: "深色背景、金色线条和星象仪式感。"
  }
];

export function getSpread(spreadId: string): Spread {
  const spread = spreads.find((item) => item.id === spreadId);
  if (!spread) {
    throw new Error(`Unknown spread: ${spreadId}`);
  }
  return spread;
}

export function getDeckStyle(deckStyleId: string): DeckStyle {
  const deckStyle = deckStyles.find((item) => item.id === deckStyleId);
  if (!deckStyle) {
    throw new Error(`Unknown deck style: ${deckStyleId}`);
  }
  return deckStyle;
}
