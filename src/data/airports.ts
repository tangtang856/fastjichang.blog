export type BillingCycle = "weekly" | "monthly" | "yearly" | "biennial" | "one-time" | "free";

export interface Plan {
  name: string;
  price: number;
  currency: "USD" | "EUR" | "CNY";
  billingCycle: BillingCycle;
  /** Monthly (or one-time) data allowance in GB; null means unlimited bandwidth. */
  trafficGB: number | null;
  /** Traffic multiplier used by metered proxy/airport nodes (1 = default/unlisted). */
  multiplier?: number;
  /** Effective monthly cost in original currency (null for one-time non-expiring plans). */
  effectiveMonthlyPrice: number | null;
  deviceLimit: string;
  notes?: string;
}

export interface Airport {
  id: string;
  name: string;
  slug: string;
  category: "commercial-vpn" | "proxy-airport";
  description: string;

  officialUrl?: string;
  affiliateUrl?: string;

  startingPrice?: number;
  currency?: "USD" | "EUR" | "CNY";
  lineType?: string;
  couponCode?: string;

  plans: Plan[];

  protocols: string[];
  regions: string[];

  deviceLimit?: string;

  aiSupport?: string[];
  streamingSupport?: string[];

  advantages: string[];
  disadvantages: string[];

  suitableFor: string[];

  sources: string[];

  lastVerified?: string;

  testStatus: "tested" | "official-data" | "unverified";

  verificationNotes: {
    officialFacts: string[];
    unverifiedItems: string[];
  };
}

/**
 * Computes effective per-GB cost when a plan has a metered GB cap and monthly cycle.
 * One-time (不限时) plans are excluded from monthly per-GB auto-ranking and computed transparently by total price / GB.
 */
export function calculateCostPerGB(plan: Plan): number | null {
  if (plan.trafficGB === null || plan.trafficGB <= 0) {
    return null;
  }
  const basePrice = plan.effectiveMonthlyPrice !== null ? plan.effectiveMonthlyPrice : plan.price;
  const multiplier = plan.multiplier && plan.multiplier > 0 ? plan.multiplier : 1;
  const usableGB = plan.trafficGB / multiplier;
  if (usableGB <= 0) {
    return null;
  }
  return Number((basePrice / usableGB).toFixed(4));
}

export const airports: Airport[] = [
  {
    "id": "breezenet",
    "name": "微风网络 Breezenet",
    "slug": "breezenet",
    "category": "proxy-airport",
    "description": "采用 IEPL/IPLC 专线架构的代理机场服务，支持 VLESS、Shadowsocks 与 Trojan 协议，起步 ¥8/月含 200GB 流量。",
    "affiliateUrl": "https://edp01.breezenetaff.com/#/?code=h4GlIXwC",
    "startingPrice": 8,
    "currency": "CNY",
    "lineType": "IEPL/IPLC 专线",
    "couponCode": "weifeng90",
    "plans": [
      {
        "name": "微风入门版",
        "price": 8,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 200,
        "multiplier": 1,
        "effectiveMonthlyPrice": 8,
        "deviceLimit": "4 台设备",
        "notes": "¥8/月起，200GB 月度流量，参考优惠码 weifeng90"
      },
      {
        "name": "微风进阶版",
        "price": 18,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 500,
        "multiplier": 1,
        "effectiveMonthlyPrice": 18,
        "deviceLimit": "6 台设备",
        "notes": "¥18/月，500GB 月度流量，IEPL/IPLC 专线配置"
      }
    ],
    "protocols": [
      "VLESS",
      "Shadowsocks",
      "Trojan"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "英国",
      "德国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT Plus、Claude 3.5 Sonnet、Perplexity、Midjourney（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix 4K、Disney+、YouTube 4K、TikTok（实时解锁尚未核实）"
    ],
    "advantages": [
      "按参考资料月付起步 ¥8 即可获得 200GB 流量，标称每 GB 成本约 ¥0.040",
      "同时支持 VLESS、Shadowsocks 与 Trojan 多种主流代理协议",
      "进阶版月付 ¥18 提供 500GB 流量并支持 6 台设备"
    ],
    "disadvantages": [
      "入门版在促销高峰时段节点可能需要智能排队",
      "各节点实际流量倍率与三网本地实测速率尚未核实"
    ],
    "suitableFor": [
      "高性价比大流量月付需求用户",
      "多设备日常与流媒体/AI 访问用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "微风入门版 ¥8/月（200GB/4台）、微风进阶版 ¥18/月（500GB/6台）",
        "支持 VLESS、Shadowsocks、Trojan 协议，提供优惠码 weifeng90"
      ],
      "unverifiedItems": [
        "各倍率节点具体流量扣费倍率未在参考站单列，暂按 1x 标称估算",
        "中国大陆三网晚高峰实测速率及当前实时 AI/流媒体解锁率尚未核实"
      ]
    }
  },
  {
    "id": "muguang",
    "name": "暮光网络",
    "slug": "muguang",
    "category": "proxy-airport",
    "description": "采用专线节点与 VLESS / Shadowsocks 协议的稳定型机场，月付 ¥20/月起含 120GB 流量，覆盖亚太与欧美主要地区。",
    "affiliateUrl": "https://varnexa.twilightaff.com/#/?code=8EtJCnBT",
    "startingPrice": 20,
    "currency": "CNY",
    "lineType": "专线节点",
    "plans": [
      {
        "name": "专线基础月付",
        "price": 20,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 120,
        "multiplier": 1,
        "effectiveMonthlyPrice": 20,
        "deviceLimit": "4 台设备",
        "notes": "¥20/月起，120GB/月专线节点"
      },
      {
        "name": "海量进阶月付",
        "price": 38,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 300,
        "multiplier": 1,
        "effectiveMonthlyPrice": 38,
        "deviceLimit": "6 台设备",
        "notes": "¥38/月，300GB 月度大流量方案"
      }
    ],
    "protocols": [
      "VLESS",
      "Shadowsocks"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国",
      "英国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude、Gemini（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube Premium（实时解锁尚未核实）"
    ],
    "advantages": [
      "提供 VLESS 与 Shadowsocks 双协议支持，覆盖德国等欧洲节点",
      "进阶版 ¥38/300GB 折合 ¥0.127/GB，流量较基础版充裕"
    ],
    "disadvantages": [
      "暂无免费试用通道，设备数限制在 4–6 台",
      "实际节点流量倍率与晚高峰速率尚未核实"
    ],
    "suitableFor": [
      "有欧洲（德国/英国）节点需求及常规 AI/流媒体用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "专线基础月付 ¥20/月（120GB/4台）、海量进阶月付 ¥38/月（300GB/6台）",
        "支持 VLESS 与 Shadowsocks 协议"
      ],
      "unverifiedItems": [
        "实际节点倍率与本地宽带实测速度尚未核实"
      ]
    }
  },
  {
    "id": "feimaoyun",
    "name": "飞猫云",
    "slug": "feimaoyun",
    "category": "proxy-airport",
    "description": "提供 IEPL/IPLC 与优质中转双线调度的机场服务，年付折算约 ¥7/月起（150GB），纯月付畅享版 ¥16/月含 350GB 流量。",
    "affiliateUrl": "https://flycat1.flycatvipaff.cc/#/?code=MlwqPqcx",
    "startingPrice": 7,
    "currency": "CNY",
    "lineType": "IEPL/IPLC / 优质中转",
    "couponCode": "flycat888",
    "plans": [
      {
        "name": "特惠年付折算",
        "price": 84,
        "currency": "CNY",
        "billingCycle": "yearly",
        "trafficGB": 150,
        "multiplier": 1,
        "effectiveMonthlyPrice": 7,
        "deviceLimit": "4 台设备",
        "notes": "参考站标注年付折算约 ¥7/月起（150GB/月），优惠码 flycat888"
      },
      {
        "name": "畅享月付版",
        "price": 16,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 350,
        "multiplier": 1,
        "effectiveMonthlyPrice": 16,
        "deviceLimit": "6 台设备",
        "notes": "¥16/月，350GB 月度流量，支持双线冗余智能调度"
      }
    ],
    "protocols": [
      "Shadowsocks",
      "V2Ray",
      "Trojan"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "韩国",
      "德国/英国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude、Copilot（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube Premium（实时解锁尚未核实）"
    ],
    "advantages": [
      "年付折算约 ¥7/月（150GB）且纯月付 ¥16/月（350GB）单位流量成本较低",
      "支持 Shadowsocks、V2Ray、Trojan 三协议与一键配置引导，对新手较友好"
    ],
    "disadvantages": [
      "低价 ¥7/月档位属于年付折算价格，单月短付门槛为 ¥16/月",
      "冷门小众地区节点较少，实际倍率与三网测速尚未核实"
    ],
    "suitableFor": [
      "注重单 GB 低成本的常规用户",
      "需要韩国/亚太主流节点的新手用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "特惠年付折算约 ¥7/月（150GB/4台）、畅享月付版 ¥16/月（350GB/6台）",
        "优惠码 flycat888，支持 Shadowsocks、V2Ray、Trojan"
      ],
      "unverifiedItems": [
        "具体年付整年实付总额以官网结账为准，节点倍率与本地测速尚未核实"
      ]
    }
  },
  {
    "id": "wuyou",
    "name": "无忧",
    "slug": "wuyou",
    "category": "proxy-airport",
    "description": "专注于 IPLC 专线接入的代理机场（部分渠道称无忧链接），基础月付 ¥19/月含 100GB 流量，支持 Shadowsocks 与 V2Ray。",
    "affiliateUrl": "https://wep01.worryfreeaff.com/#/?code=oGi9FQ0J",
    "startingPrice": 19,
    "currency": "CNY",
    "lineType": "IPLC 专线",
    "couponCode": "wuyou666",
    "plans": [
      {
        "name": "无忧基础版",
        "price": 19,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 100,
        "multiplier": 1,
        "effectiveMonthlyPrice": 19,
        "deviceLimit": "4 台设备",
        "notes": "¥19/月起，100GB/月 IPLC 专线，参考优惠码 wuyou666"
      },
      {
        "name": "无忧进阶版",
        "price": 36,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 260,
        "multiplier": 1,
        "effectiveMonthlyPrice": 36,
        "deviceLimit": "6 台设备",
        "notes": "¥36/月，260GB 月度流量，支持 6 台设备"
      }
    ],
    "protocols": [
      "Shadowsocks",
      "V2Ray"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国/英国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube HD（实时解锁尚未核实）"
    ],
    "advantages": [
      "IPLC 专线月付门槛 ¥19 起，无需年付绑定即可月度试用",
      "基础与进阶均提供 4–6 台并发设备支持"
    ],
    "disadvantages": [
      "基础套餐标称带宽上限处于中等水平，单 GB 成本 ¥0.190/GB 高于中转机场",
      "实际流量倍率与三网测速数据尚未核实"
    ],
    "suitableFor": [
      "看重 IPLC 专线架构且预算在 ¥20/月左右的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "无忧基础版 ¥19/月（100GB/4台）、无忧进阶版 ¥36/月（260GB/6台）",
        "优惠码 wuyou666，支持 Shadowsocks 与 V2Ray"
      ],
      "unverifiedItems": [
        "IPLC 专线具体倍率规则与本地实测延迟尚未核实"
      ]
    }
  },
  {
    "id": "lingmao",
    "name": "灵猫",
    "slug": "lingmao",
    "category": "proxy-airport",
    "description": "面向流媒体与 AI 场景的 IPLC 专线机场，提供 ¥25/月（150GB）与 ¥48/月（350GB）两档月付方案，支持 V2Ray 与 Shadowsocks。",
    "affiliateUrl": "https://vip02.civetaff.com/#/?code=SXY8qyrG",
    "startingPrice": 25,
    "currency": "CNY",
    "lineType": "IPLC 专线",
    "plans": [
      {
        "name": "IPLC 专线版",
        "price": 25,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 150,
        "multiplier": 1,
        "effectiveMonthlyPrice": 25,
        "deviceLimit": "4 台设备",
        "notes": "¥25/月起，150GB/月 IPLC 专线"
      },
      {
        "name": "旗舰大流量版",
        "price": 48,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 350,
        "multiplier": 1,
        "effectiveMonthlyPrice": 48,
        "deviceLimit": "6 台设备",
        "notes": "¥48/月，350GB 月度流量，支持 6 台设备"
      }
    ],
    "protocols": [
      "V2Ray",
      "Shadowsocks"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "英国",
      "德国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude 3.5 Sonnet、Gemini（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube 4K（实时解锁尚未核实）"
    ],
    "advantages": [
      "专线版流量配额（150GB / 350GB）与主流 IPLC 档位对齐，覆盖亚太及英美欧节点",
      "支持 V2Ray 与 Shadowsocks 通用客户端配置"
    ],
    "disadvantages": [
      "月付起步 ¥25 属于专线常规区间，无极低预算入门包",
      "全节点原生 IP 解锁及具体流量倍率尚未核实"
    ],
    "suitableFor": [
      "预算在 ¥25–¥48/月、需要标准 IPLC 专线体验的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "IPLC 专线版 ¥25/月（150GB/4台）、旗舰大流量版 ¥48/月（350GB/6台）",
        "支持 V2Ray 与 Shadowsocks"
      ],
      "unverifiedItems": [
        "节点实际倍率与三网实测延迟尚未核实"
      ]
    }
  },
  {
    "id": "flashleap",
    "name": "闪跃 FlashLeap",
    "slug": "flashleap",
    "category": "proxy-airport",
    "description": "主打 IPLC 纯专线传输的高速机场，支持 Shadowsocks、Trojan 与 V2Ray，纯专线入门版 ¥24/月起含 150GB 流量。",
    "affiliateUrl": "https://vip02.flashleapaff.com/#/?code=8ZIV6HQ3",
    "startingPrice": 24,
    "currency": "CNY",
    "lineType": "IPLC 纯专线",
    "couponCode": "shanyue",
    "plans": [
      {
        "name": "纯专线入门版",
        "price": 24,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 150,
        "multiplier": 1,
        "effectiveMonthlyPrice": 24,
        "deviceLimit": "4 台设备",
        "notes": "¥24/月起，150GB/月 IPLC 纯专线，参考优惠码 shanyue"
      },
      {
        "name": "纯专线进阶版",
        "price": 46,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 360,
        "multiplier": 1,
        "effectiveMonthlyPrice": 46,
        "deviceLimit": "6 台设备",
        "notes": "¥46/月，360GB 月度流量，面向低延迟与高画质视频需求"
      }
    ],
    "protocols": [
      "Shadowsocks",
      "Trojan",
      "V2Ray"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国/英国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude、Midjourney（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix 4K、Disney+、YouTube 4K（实时解锁尚未核实）"
    ],
    "advantages": [
      "IPLC 纯专线入门版即提供 150GB/月（¥0.160/GB），且支持多协议切换",
      "进阶版 ¥46/360GB 折合 ¥0.128/GB，在纯专线产品中流量配比均衡"
    ],
    "disadvantages": [
      "热门活动期间部分节点可能较为紧俏",
      "实际流量倍率与三网本地测速结果尚未核实"
    ],
    "suitableFor": [
      "注重低延迟与高稳定性的 IPLC 纯专线用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "纯专线入门版 ¥24/月（150GB/4台）、进阶版 ¥46/月（360GB/6台）",
        "优惠码 shanyue，支持 Shadowsocks、Trojan、V2Ray"
      ],
      "unverifiedItems": [
        "具体专线倍率与本地晚高峰延迟尚未核实"
      ]
    }
  },
  {
    "id": "firefly",
    "name": "萤火虫（Firefly）",
    "slug": "firefly",
    "category": "proxy-airport",
    "description": "支持 VLESS 与 Trojan 协议的轻量优质线路机场（部分页面亦称 Firefly机场），年付折算 ¥8/月起，标准月付 ¥16/月含 160GB。",
    "affiliateUrl": "https://vip02.fireflyaff.com/#/?code=uTKLkAyC",
    "startingPrice": 8,
    "currency": "CNY",
    "lineType": "优质线路",
    "couponCode": "firefly",
    "plans": [
      {
        "name": "特惠年付折算",
        "price": 96,
        "currency": "CNY",
        "billingCycle": "yearly",
        "trafficGB": 60,
        "multiplier": 1,
        "effectiveMonthlyPrice": 8,
        "deviceLimit": "3 台设备",
        "notes": "参考站标注年付折算约 ¥8/月，60GB/月，优惠码 firefly"
      },
      {
        "name": "标准月付版",
        "price": 16,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 160,
        "multiplier": 1,
        "effectiveMonthlyPrice": 16,
        "deviceLimit": "5 台设备",
        "notes": "¥16/月，160GB 月度流量，支持 VLESS 与 Trojan"
      }
    ],
    "protocols": [
      "VLESS",
      "Trojan"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国/英国"
    ],
    "deviceLimit": "3–5 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、YouTube Premium（实时解锁尚未核实）"
    ],
    "advantages": [
      "主打 VLESS 与 Trojan 新一代抗特征协议，客户端适配简洁",
      "标准月付 ¥16 提供 160GB 流量（折合 ¥0.100/GB）并支持 5 台设备"
    ],
    "disadvantages": [
      "年付入门版每月仅 60GB 流量，且限制 3 台设备",
      "实际节点流量倍率与本地测速结果尚未核实"
    ],
    "suitableFor": [
      "轻度日常浏览与文字办公用户",
      "偏好 VLESS/Trojan 协议的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "年付折算约 ¥8/月（60GB/3台）、标准月付 ¥16/月（160GB/5台）",
        "优惠码 firefly，支持 VLESS 与 Trojan"
      ],
      "unverifiedItems": [
        "节点实际流量倍率与晚高峰稳定性尚未核实"
      ]
    }
  },
  {
    "id": "kuajie",
    "name": "跨界",
    "slug": "kuajie",
    "category": "proxy-airport",
    "description": "采用全专线架构的代理机场服务（部分页面称跨界云），支持 Shadowsocks 与 Trojan 协议，基础月付 ¥20/月含 120GB。",
    "affiliateUrl": "https://vip02.kuajieaff.com/#/?code=gUdHVaoC",
    "startingPrice": 20,
    "currency": "CNY",
    "lineType": "全专线架构",
    "plans": [
      {
        "name": "全专线基础版",
        "price": 20,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 120,
        "multiplier": 1,
        "effectiveMonthlyPrice": 20,
        "deviceLimit": "4 台设备",
        "notes": "¥20/月起，120GB/月全专线架构"
      },
      {
        "name": "全专线旗舰版",
        "price": 42,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 320,
        "multiplier": 1,
        "effectiveMonthlyPrice": 42,
        "deviceLimit": "6 台设备",
        "notes": "¥42/月，320GB 月度流量，支持 6 台设备"
      }
    ],
    "protocols": [
      "Shadowsocks",
      "Trojan"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "英国",
      "德国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude、Perplexity（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube 4K（实时解锁尚未核实）"
    ],
    "advantages": [
      "全专线架构起步价 ¥20/月（120GB），同时支持 Shadowsocks 与 Trojan",
      "覆盖亚太及英美欧常用节点区域"
    ],
    "disadvantages": [
      "部分热门月付套餐偶有售罄需等待补货",
      "具体节点流量倍率与本地测速表现尚未核实"
    ],
    "suitableFor": [
      "偏好全专线架构且重视 Trojan 协议兼容性的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "全专线基础版 ¥20/月（120GB/4台）、旗舰版 ¥42/月（320GB/6台）",
        "支持 Shadowsocks 与 Trojan 协议"
      ],
      "unverifiedItems": [
        "库存动态、实际倍率与本地三网延迟尚未核实"
      ]
    }
  },
  {
    "id": "yinxingren",
    "name": "隐形人",
    "slug": "yinxingren",
    "category": "proxy-airport",
    "description": "支持 Shadowsocks、Trojan 与新一代 Hysteria2 协议的 IEPL 纯专线机场，覆盖 5–8 台设备并针对 AI 与流媒体环境优化。",
    "affiliateUrl": "https://varnexa.invisibleaff.com/#/?code=5BkMj6bD",
    "startingPrice": 24,
    "currency": "CNY",
    "lineType": "IEPL 纯专线",
    "couponCode": "yxr888",
    "plans": [
      {
        "name": "纯专线入门版",
        "price": 24,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 144,
        "multiplier": 1,
        "effectiveMonthlyPrice": 24,
        "deviceLimit": "5 台设备",
        "notes": "¥24/月起，144GB/月 IEPL 纯专线，参考优惠码 yxr888"
      },
      {
        "name": "纯专线主力版",
        "price": 48,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 350,
        "multiplier": 1,
        "effectiveMonthlyPrice": 48,
        "deviceLimit": "8 台设备",
        "notes": "¥48/月，350GB 月度流量，支持多达 8 台并发设备"
      }
    ],
    "protocols": [
      "Shadowsocks",
      "Trojan",
      "Hysteria2"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "英国",
      "韩国",
      "德国"
    ],
    "deviceLimit": "5–8 台设备",
    "aiSupport": [
      "参考资料显示覆盖 ChatGPT、Claude 3.5、Midjourney、Gemini、Copilot（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示覆盖 Netflix 4K、Disney+、YouTube Premium、HBO Max（实时解锁尚未核实）"
    ],
    "advantages": [
      "少见支持 Hysteria2 现代拥塞控制协议的 IEPL 纯专线服务，并发设备数达 5–8 台",
      "地区覆盖较全（含韩国与英美欧亚太），支持优惠码 yxr888"
    ],
    "disadvantages": [
      "起步价 ¥24/月高于普通公网中转机场，且无免费试用层",
      "原生双 ISP 落地实时状态及各节点倍率尚未核实"
    ],
    "suitableFor": [
      "重度 AI 工具与跨区流媒体用户",
      "需要 5–8 台多设备同时在线的家庭或团队用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "纯专线入门版 ¥24/月（144GB/5台）、主力版 ¥48/月（350GB/8台）",
        "优惠码 yxr888，支持 Shadowsocks、Trojan、Hysteria2"
      ],
      "unverifiedItems": [
        "节点流量倍率、双 ISP 出口风控表现及三网晚高峰实测速率尚未核实"
      ]
    }
  },
  {
    "id": "feiv",
    "name": "飞V",
    "slug": "feiv",
    "category": "proxy-airport",
    "description": "主打超低门槛入门与不限时流量包的优化线路机场，轻量月付仅 ¥4.9/月（100GB），另提供 ¥29 不限时 200GB 备用方案。",
    "affiliateUrl": "https://varnexa.flyvaff.com/#/?code=Ks7qO8qe",
    "startingPrice": 4.9,
    "currency": "CNY",
    "lineType": "优化线路",
    "plans": [
      {
        "name": "轻量入门版",
        "price": 4.9,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 100,
        "multiplier": 1,
        "effectiveMonthlyPrice": 4.9,
        "deviceLimit": "3 台设备",
        "notes": "¥4.9/月起，100GB 月度流量，极低试错门槛"
      },
      {
        "name": "不限时海量版",
        "price": 29,
        "currency": "CNY",
        "billingCycle": "one-time",
        "trafficGB": 200,
        "multiplier": 1,
        "effectiveMonthlyPrice": null,
        "deviceLimit": "5 台设备",
        "notes": "不限时一次性 200GB 流量包（不清零，不参与月付排序）"
      }
    ],
    "protocols": [
      "Trojan",
      "V2Ray"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国/英国"
    ],
    "deviceLimit": "3–5 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 YouTube HD、Bilibili 港澳台（实时解锁尚未核实）"
    ],
    "advantages": [
      "轻量入门版 ¥4.9/月 100GB，是当前清单中最低的月付试错门槛",
      "提供 ¥29/200GB 不限时一次性套餐，适合作为长期备用机场"
    ],
    "disadvantages": [
      "晚高峰带宽有一定限制，节点数量相比专线型机场偏精简",
      "实际节点流量倍率与本地三网延迟尚未核实"
    ],
    "suitableFor": [
      "极低预算入门用户",
      "需要不限时流量包作为应急备用节点的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "轻量入门版 ¥4.9/月（100GB/3台）、不限时海量版 ¥29（200GB 不限时/5台）",
        "支持 Trojan 与 V2Ray 协议"
      ],
      "unverifiedItems": [
        "晚高峰实际可用带宽与各节点具体倍率尚未核实"
      ]
    }
  },
  {
    "id": "laddercloud",
    "name": "梯子云 LadderCloud",
    "slug": "laddercloud",
    "category": "proxy-airport",
    "description": "提供优化中转与专线方案的多协议机场服务，支持 Shadowsocks、Trojan 与 V2Ray，起步 ¥25/月含 125GB 流量。",
    "affiliateUrl": "https://varnexa.ladderaff.com/#/?code=eC6eLAbq",
    "startingPrice": 25,
    "currency": "CNY",
    "lineType": "优化中转/专线",
    "plans": [
      {
        "name": "中转基础版",
        "price": 25,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 125,
        "multiplier": 1,
        "effectiveMonthlyPrice": 25,
        "deviceLimit": "4 台设备",
        "notes": "¥25/月起，125GB/月高速中转"
      },
      {
        "name": "海量专线版",
        "price": 48,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 350,
        "multiplier": 1,
        "effectiveMonthlyPrice": 48,
        "deviceLimit": "6 台设备",
        "notes": "¥48/月，350GB 月度流量（高阶可扩展更高流量档位）"
      }
    ],
    "protocols": [
      "Shadowsocks",
      "Trojan",
      "V2Ray"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "英国",
      "德国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude、Gemini（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube Premium（实时解锁尚未核实）"
    ],
    "advantages": [
      "完整兼容 Shadowsocks、Trojan、V2Ray 三类主流协议",
      "提供从 125GB 到 350GB+ 的阶梯容量选择"
    ],
    "disadvantages": [
      "基础档 ¥25/125GB 折算 ¥0.200/GB，起步性价比一般",
      "实际倍率与晚高峰测速尚未核实"
    ],
    "suitableFor": [
      "习惯使用 SS/Trojan/V2Ray 多协议备份的中重度用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "中转基础版 ¥25/月（125GB/4台）、海量专线版 ¥48/月（350GB/6台）",
        "支持 Shadowsocks、Trojan、V2Ray"
      ],
      "unverifiedItems": [
        "节点实际倍率与三网本地实测带宽尚未核实"
      ]
    }
  },
  {
    "id": "wavenet",
    "name": "浪网 WaveNet",
    "slug": "wavenet",
    "category": "proxy-airport",
    "description": "主打自研客户端优化线路与 VLESS / Trojan 协议的高端梯子服务，月付 ¥30/月起含 150GB 流量，最高支持 8 台并发设备。",
    "affiliateUrl": "https://varnexa.wavenetaff.com/#/?code=8fwQQBdy",
    "startingPrice": 30,
    "currency": "CNY",
    "lineType": "自研客户端优化线路",
    "plans": [
      {
        "name": "自研优化版",
        "price": 30,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 150,
        "multiplier": 1,
        "effectiveMonthlyPrice": 30,
        "deviceLimit": "5 台设备",
        "notes": "¥30/月起，150GB/月，支持自研客户端与 5 台设备"
      },
      {
        "name": "自研旗舰版",
        "price": 58,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 360,
        "multiplier": 1,
        "effectiveMonthlyPrice": 58,
        "deviceLimit": "8 台设备",
        "notes": "¥58/月，360GB/月，支持 8 台设备"
      }
    ],
    "protocols": [
      "VLESS",
      "Trojan"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "英国",
      "德国"
    ],
    "deviceLimit": "5–8 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT Plus、Claude 3.5 Sonnet、Perplexity（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix 4K、Disney+、YouTube 4K（实时解锁尚未核实）"
    ],
    "advantages": [
      "提供自研客户端与 VLESS/Trojan 现代协议，新手上手门槛低",
      "并发设备数达 5–8 台，覆盖亚太与英德美常用区域"
    ],
    "disadvantages": [
      "月付起步 ¥30 处于偏高价位，面向预算更充裕的进阶用户",
      "自研客户端代码透明度及各节点实测速率尚未核实"
    ],
    "suitableFor": [
      "偏好省心自研客户端、多设备（5–8台）且预算充裕的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "自研优化版 ¥30/月（150GB/5台）、自研旗舰版 ¥58/月（360GB/8台）",
        "支持 VLESS 与 Trojan 协议"
      ],
      "unverifiedItems": [
        "节点流量倍率与本地三网实测延迟尚未核实"
      ]
    }
  },
  {
    "id": "lingdongcloud",
    "name": "灵动云",
    "slug": "lingdongcloud",
    "category": "proxy-airport",
    "description": "主打 Trojan 与 Shadowsocks 均衡配置的优化节点机场，月付 ¥20/月起含 100GB 流量，畅享月付 ¥36/月含 260GB。",
    "affiliateUrl": "https://varnexa.lingdongaff.com/#/?code=kd4yTgUr",
    "startingPrice": 20,
    "currency": "CNY",
    "lineType": "优化节点",
    "plans": [
      {
        "name": "均衡基础版",
        "price": 20,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 100,
        "multiplier": 1,
        "effectiveMonthlyPrice": 20,
        "deviceLimit": "4 台设备",
        "notes": "¥20/月起，100GB 月度流量"
      },
      {
        "name": "畅享月付版",
        "price": 36,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 260,
        "multiplier": 1,
        "effectiveMonthlyPrice": 36,
        "deviceLimit": "6 台设备",
        "notes": "¥36/月，260GB 月度流量，Trojan 协议支持"
      }
    ],
    "protocols": [
      "Trojan",
      "Shadowsocks"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国/英国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、YouTube 4K、Disney+（实时解锁尚未核实）"
    ],
    "advantages": [
      "Trojan + Shadowsocks 双协议组合在主流 Clash/v2ray 客户端中兼容性极高",
      "定价档位清晰，无复杂捆绑规则"
    ],
    "disadvantages": [
      "促销优惠码活动较少，入门 100GB 单价相对偏高（¥0.200/GB）",
      "实际节点流量倍率与本地测速结果尚未核实"
    ],
    "suitableFor": [
      "追求稳定常规配置、不折腾复杂协议的新手与进阶用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "均衡基础版 ¥20/月（100GB/4台）、畅享月付版 ¥36/月（260GB/6台）",
        "支持 Trojan 与 Shadowsocks"
      ],
      "unverifiedItems": [
        "节点倍率规则与本地晚高峰实际速度尚未核实"
      ]
    }
  },
  {
    "id": "quanqiuyun",
    "name": "全球云",
    "slug": "quanqiuyun",
    "category": "proxy-airport",
    "description": "采用经典中转优化架构并支持 VLESS / Trojan 双协议的机场服务，月付约 ¥20/月起含 120GB 流量，提供优惠码 tt88。",
    "affiliateUrl": "https://sswdh.gcvipaff.com/#/?code=8N1mSmYo",
    "startingPrice": 20,
    "currency": "CNY",
    "lineType": "中转优化",
    "couponCode": "tt88",
    "plans": [
      {
        "name": "中转经典版",
        "price": 20,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 120,
        "multiplier": 1,
        "effectiveMonthlyPrice": 20,
        "deviceLimit": "4 台设备",
        "notes": "约 ¥20/月起，120GB/月经典中转优化，参考优惠码 tt88"
      },
      {
        "name": "中转海量版",
        "price": 38,
        "currency": "CNY",
        "billingCycle": "monthly",
        "trafficGB": 300,
        "multiplier": 1,
        "effectiveMonthlyPrice": 38,
        "deviceLimit": "6 台设备",
        "notes": "¥38/月，300GB 月度流量，VLESS / Trojan 双协议"
      }
    ],
    "protocols": [
      "VLESS",
      "Trojan"
    ],
    "regions": [
      "香港",
      "台湾",
      "日本",
      "新加坡",
      "美国",
      "德国/英国"
    ],
    "deviceLimit": "4–6 台设备",
    "aiSupport": [
      "参考资料显示支持 ChatGPT、Claude（实时风控尚未核实）"
    ],
    "streamingSupport": [
      "参考资料显示支持 Netflix、Disney+、YouTube 4K（实时解锁尚未核实）"
    ],
    "advantages": [
      "同时提供 VLESS 与 Trojan 现代加密协议，中转海量版折合 ¥0.127/GB",
      "支持参考优惠码 tt88 降低入手成本"
    ],
    "disadvantages": [
      "相比全内网 IPLC/IEPL 专线延迟预计高约 20ms 左右",
      "实际流量倍率与三网本地测速尚未核实"
    ],
    "suitableFor": [
      "对延迟极值不敏感、注重 VLESS/Trojan 稳定中转体验的用户"
    ],
    "sources": [
      "https://jiediantuijian.shop 公开展示资料（2026-12-04 提取）"
    ],
    "lastVerified": "2026-12-04",
    "testStatus": "official-data",
    "verificationNotes": {
      "officialFacts": [
        "中转经典版 ¥20/月（120GB/4台）、中转海量版 ¥38/月（300GB/6台）",
        "优惠码 tt88，支持 VLESS 与 Trojan"
      ],
      "unverifiedItems": [
        "各节点具体倍率与本地宽带实测吞吐尚未核实"
      ]
    }
  }
];
