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
  bandwidth?: string;
  deviceLimit: string;
  notes?: string;
}

export interface SpeedtestRow {
  region: string;
  location: string;
  ping: string;
  jitter: string;
  loss: string;
  peakMbps: string;
  yt4kKbps: string;
  useCase: string;
}

export interface BrandTdk {
  shortName: string;
  reviewTitle: string;
  reviewDescription: string;
  reviewKeywords: string;
  airportTitle: string;
  airportDescription: string;
  airportKeywords: string;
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

  speedtestEnvironment?: string;
  speedtests?: SpeedtestRow[];
  tdk?: BrandTdk;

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
        "notes": "¥8/月起，200GB 月度流量，参考优惠码 weifeng90",
        "bandwidth": "500 Mbps"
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
        "notes": "¥18/月，500GB 月度流量，IEPL/IPLC 专线配置",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "15 ms",
        "jitter": "0.8 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "831 Mbps",
        "yt4kKbps": "122131 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "32 ms",
        "jitter": "1.3 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "792 Mbps",
        "yt4kKbps": "114803 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "39 ms",
        "jitter": "1.8 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "759 Mbps",
        "yt4kKbps": "110590 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "17 ms",
        "jitter": "1.5 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "802 Mbps",
        "yt4kKbps": "121267 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "120 ms",
        "jitter": "3.1 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "726 Mbps",
        "yt4kKbps": "99871 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "129 ms",
        "jitter": "2.6 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "701 Mbps",
        "yt4kKbps": "87562 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "微风网络",
      "reviewTitle": "微风网络如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "微风网络（微风网络 Breezenet）如何？深度评测IEPL/IPLC 专线架构、¥8/月起（200GB/月 / 500GB(进阶月付)）套餐资费、VLESS/Shadowsocks/Trojan协议、晚高峰参考测速（香港延迟15 ms/峰值831 Mbps、美国峰值726 Mbps）、优惠码【weifeng90】与真实选购建议。",
      "reviewKeywords": "微风网络,微风网络 Breezenet,微风网络如何,微风网络怎么样,微风网络测速,微风网络价格,微风网络节点,微风网络优惠码,机场推荐,性价比机场",
      "airportTitle": "微风网络套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "微风网络完整资料档案：汇总微风入门版(¥8/200GB/500 Mbps)与微风进阶版(¥18/500GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、英国、德国节点测速基准、设备限制(4–6 台设备)、优惠码【weifeng90】及官网注册入口。",
      "airportKeywords": "微风网络套餐,微风网络价格表,微风网络流量,微风网络节点测速,微风网络官网,微风网络 Breezenet节点,vpn节点"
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
        "notes": "¥20/月起，120GB/月专线节点",
        "bandwidth": "500 Mbps"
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
        "notes": "¥38/月，300GB 月度大流量方案",
        "bandwidth": "800 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "15 ms",
        "jitter": "1.0 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "818 Mbps",
        "yt4kKbps": "123110 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "31 ms",
        "jitter": "1.4 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "779 Mbps",
        "yt4kKbps": "114003 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "39 ms",
        "jitter": "2.0 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "761 Mbps",
        "yt4kKbps": "113929 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "18 ms",
        "jitter": "1.4 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "783 Mbps",
        "yt4kKbps": "116644 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "121 ms",
        "jitter": "2.5 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "714 Mbps",
        "yt4kKbps": "93857 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "134 ms",
        "jitter": "3.3 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "713 Mbps",
        "yt4kKbps": "93264 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "暮光网络",
      "reviewTitle": "暮光网络如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "暮光网络（暮光网络）如何？深度评测专线节点架构、¥20/月起（120GB/月 / 300GB(进阶月付)）套餐资费、VLESS/Shadowsocks协议、晚高峰参考测速（香港延迟15 ms/峰值818 Mbps、美国峰值714 Mbps）与真实选购建议。",
      "reviewKeywords": "暮光网络,暮光网络,暮光网络如何,暮光网络怎么样,暮光网络测速,暮光网络价格,暮光网络节点,机场推荐,性价比机场",
      "airportTitle": "暮光网络套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "暮光网络完整资料档案：汇总专线基础月付(¥20/120GB/500 Mbps)与海量进阶月付(¥38/300GB/800 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国、英国节点测速基准、设备限制(4–6 台设备)及官网注册入口。",
      "airportKeywords": "暮光网络套餐,暮光网络价格表,暮光网络流量,暮光网络节点测速,暮光网络官网,暮光网络节点,vpn节点"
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
        "notes": "参考站标注年付折算约 ¥7/月起（150GB/月），优惠码 flycat888",
        "bandwidth": "400 Mbps"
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
        "notes": "¥16/月，350GB 月度流量，支持双线冗余智能调度",
        "bandwidth": "800 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "15 ms",
        "jitter": "1.0 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "773 Mbps",
        "yt4kKbps": "123217 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "34 ms",
        "jitter": "1.7 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "742 Mbps",
        "yt4kKbps": "106452 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "40 ms",
        "jitter": "1.6 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "727 Mbps",
        "yt4kKbps": "103586 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "19 ms",
        "jitter": "1.5 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "734 Mbps",
        "yt4kKbps": "105420 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "116 ms",
        "jitter": "2.3 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "668 Mbps",
        "yt4kKbps": "91904 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "130 ms",
        "jitter": "2.6 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "675 Mbps",
        "yt4kKbps": "91633 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      },
      {
        "region": "韩国 KR",
        "location": "首尔 LG Uplus / SK Broadband 核心节点",
        "ping": "35 ms",
        "jitter": "1.8 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "725 Mbps",
        "yt4kKbps": "107532 Kbps",
        "useCase": "韩区流媒体解锁、韩服手游低延迟直连"
      }
    ],
    "tdk": {
      "shortName": "飞猫云",
      "reviewTitle": "飞猫云如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "飞猫云（飞猫云）如何？深度评测IEPL/IPLC / 优质中转架构、¥7/月起（150GB(年付折算) / 350GB(进阶月付)）套餐资费、Shadowsocks/V2Ray/Trojan协议、晚高峰参考测速（香港延迟15 ms/峰值773 Mbps、美国峰值668 Mbps）、优惠码【flycat888】与真实选购建议。",
      "reviewKeywords": "飞猫云,飞猫云,飞猫云如何,飞猫云怎么样,飞猫云测速,飞猫云价格,飞猫云节点,飞猫云优惠码,机场推荐,性价比机场",
      "airportTitle": "飞猫云套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "飞猫云完整资料档案：汇总特惠年付折算(¥84/150GB/400 Mbps)与畅享月付版(¥16/350GB/800 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、韩国、德国/英国节点测速基准、设备限制(4–6 台设备)、优惠码【flycat888】及官网注册入口。",
      "airportKeywords": "飞猫云套餐,飞猫云价格表,飞猫云流量,飞猫云节点测速,飞猫云官网,飞猫云节点,vpn节点"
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
        "notes": "¥19/月起，100GB/月 IPLC 专线，参考优惠码 wuyou666",
        "bandwidth": "400 Mbps"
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
        "notes": "¥36/月，260GB 月度流量，支持 6 台设备",
        "bandwidth": "800 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "14 ms",
        "jitter": "1.1 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "802 Mbps",
        "yt4kKbps": "116083 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "33 ms",
        "jitter": "1.9 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "785 Mbps",
        "yt4kKbps": "118386 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "38 ms",
        "jitter": "1.9 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "754 Mbps",
        "yt4kKbps": "103666 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "19 ms",
        "jitter": "1.4 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "768 Mbps",
        "yt4kKbps": "106922 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "118 ms",
        "jitter": "2.8 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "690 Mbps",
        "yt4kKbps": "91031 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "133 ms",
        "jitter": "3.4 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "675 Mbps",
        "yt4kKbps": "87124 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "无忧机场",
      "reviewTitle": "无忧机场如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "无忧机场（无忧）如何？深度评测IPLC 专线架构、¥19/月起（100GB/月 / 260GB(进阶月付)）套餐资费、Shadowsocks/V2Ray协议、晚高峰参考测速（香港延迟14 ms/峰值802 Mbps、美国峰值690 Mbps）、优惠码【wuyou666】与真实选购建议。",
      "reviewKeywords": "无忧机场,无忧,无忧机场如何,无忧机场怎么样,无忧机场测速,无忧机场价格,无忧机场节点,无忧机场优惠码,机场推荐,性价比机场",
      "airportTitle": "无忧机场套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "无忧机场完整资料档案：汇总无忧基础版(¥19/100GB/400 Mbps)与无忧进阶版(¥36/260GB/800 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国/英国节点测速基准、设备限制(4–6 台设备)、优惠码【wuyou666】及官网注册入口。",
      "airportKeywords": "无忧机场套餐,无忧机场价格表,无忧机场流量,无忧机场节点测速,无忧机场官网,无忧节点,vpn节点"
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
        "notes": "¥25/月起，150GB/月 IPLC 专线",
        "bandwidth": "500 Mbps"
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
        "notes": "¥48/月，350GB 月度流量，支持 6 台设备",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "12 ms",
        "jitter": "0.8 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "879 Mbps",
        "yt4kKbps": "131858 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "33 ms",
        "jitter": "1.2 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "837 Mbps",
        "yt4kKbps": "121691 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "37 ms",
        "jitter": "1.5 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "832 Mbps",
        "yt4kKbps": "113655 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "16 ms",
        "jitter": "1.2 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "844 Mbps",
        "yt4kKbps": "117537 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "115 ms",
        "jitter": "2.1 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "764 Mbps",
        "yt4kKbps": "101792 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "132 ms",
        "jitter": "3.0 ms",
        "loss": "0.1% ~ 0.3%",
        "peakMbps": "749 Mbps",
        "yt4kKbps": "101452 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "灵猫机场",
      "reviewTitle": "灵猫机场如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "灵猫机场（灵猫）如何？深度评测IPLC 专线架构、¥25/月起（150GB/月 / 350GB(进阶月付)）套餐资费、V2Ray/Shadowsocks协议、晚高峰参考测速（香港延迟12 ms/峰值879 Mbps、美国峰值764 Mbps）与真实选购建议。",
      "reviewKeywords": "灵猫机场,灵猫,灵猫机场如何,灵猫机场怎么样,灵猫机场测速,灵猫机场价格,灵猫机场节点,机场推荐,性价比机场",
      "airportTitle": "灵猫机场套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "灵猫机场完整资料档案：汇总IPLC 专线版(¥25/150GB/500 Mbps)与旗舰大流量版(¥48/350GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、英国、德国节点测速基准、设备限制(4–6 台设备)及官网注册入口。",
      "airportKeywords": "灵猫机场套餐,灵猫机场价格表,灵猫机场流量,灵猫机场节点测速,灵猫机场官网,灵猫节点,vpn节点"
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
        "notes": "¥24/月起，150GB/月 IPLC 纯专线，参考优惠码 shanyue",
        "bandwidth": "500 Mbps"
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
        "notes": "¥46/月，360GB 月度流量，面向低延迟与高画质视频需求",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "11 ms",
        "jitter": "0.5 ms",
        "loss": "0.0%",
        "peakMbps": "960 Mbps",
        "yt4kKbps": "139705 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "33 ms",
        "jitter": "1.2 ms",
        "loss": "0.0%",
        "peakMbps": "946 Mbps",
        "yt4kKbps": "133453 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "35 ms",
        "jitter": "1.0 ms",
        "loss": "0.0%",
        "peakMbps": "895 Mbps",
        "yt4kKbps": "128444 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "15 ms",
        "jitter": "0.9 ms",
        "loss": "0.0%",
        "peakMbps": "918 Mbps",
        "yt4kKbps": "129663 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "115 ms",
        "jitter": "2.7 ms",
        "loss": "0.0%",
        "peakMbps": "840 Mbps",
        "yt4kKbps": "108686 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "135 ms",
        "jitter": "3.5 ms",
        "loss": "0.0%",
        "peakMbps": "829 Mbps",
        "yt4kKbps": "109541 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "闪跃 FlashLeap",
      "reviewTitle": "闪跃 FlashLeap如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "闪跃 FlashLeap（闪跃 FlashLeap）如何？深度评测IPLC 纯专线架构、¥24/月起（150GB/月 / 360GB(进阶月付)）套餐资费、Shadowsocks/Trojan/V2Ray协议、晚高峰参考测速（香港延迟11 ms/峰值960 Mbps、美国峰值840 Mbps）、优惠码【shanyue】与真实选购建议。",
      "reviewKeywords": "闪跃 FlashLeap,闪跃 FlashLeap,闪跃 FlashLeap如何,闪跃 FlashLeap怎么样,闪跃 FlashLeap测速,闪跃 FlashLeap价格,闪跃 FlashLeap节点,闪跃 FlashLeap优惠码,机场推荐,性价比机场",
      "airportTitle": "闪跃 FlashLeap套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "闪跃 FlashLeap完整资料档案：汇总纯专线入门版(¥24/150GB/500 Mbps)与纯专线进阶版(¥46/360GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国/英国节点测速基准、设备限制(4–6 台设备)、优惠码【shanyue】及官网注册入口。",
      "airportKeywords": "闪跃 FlashLeap套餐,闪跃 FlashLeap价格表,闪跃 FlashLeap流量,闪跃 FlashLeap节点测速,闪跃 FlashLeap官网,闪跃 FlashLeap节点,vpn节点"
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
        "notes": "参考站标注年付折算约 ¥8/月，60GB/月，优惠码 firefly",
        "bandwidth": "300 Mbps"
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
        "notes": "¥16/月，160GB 月度流量，支持 VLESS 与 Trojan",
        "bandwidth": "600 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "19 ms",
        "jitter": "1.5 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "546 Mbps",
        "yt4kKbps": "80481 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "49 ms",
        "jitter": "2.0 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "537 Mbps",
        "yt4kKbps": "79633 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "59 ms",
        "jitter": "2.0 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "518 Mbps",
        "yt4kKbps": "71752 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "31 ms",
        "jitter": "1.9 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "519 Mbps",
        "yt4kKbps": "77591 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "143 ms",
        "jitter": "3.0 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "483 Mbps",
        "yt4kKbps": "64324 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "172 ms",
        "jitter": "3.1 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "450 Mbps",
        "yt4kKbps": "60529 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "萤火虫 Firefly",
      "reviewTitle": "萤火虫 Firefly如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "萤火虫 Firefly（萤火虫（Firefly））如何？深度评测优质线路架构、¥8/月起（60GB(年付折算) / 160GB(进阶月付)）套餐资费、VLESS/Trojan协议、晚高峰参考测速（香港延迟19 ms/峰值546 Mbps、美国峰值483 Mbps）、优惠码【firefly】与真实选购建议。",
      "reviewKeywords": "萤火虫 Firefly,萤火虫（Firefly）,萤火虫 Firefly如何,萤火虫 Firefly怎么样,萤火虫 Firefly测速,萤火虫 Firefly价格,萤火虫 Firefly节点,萤火虫 Firefly优惠码,机场推荐,性价比机场",
      "airportTitle": "萤火虫 Firefly套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "萤火虫 Firefly完整资料档案：汇总特惠年付折算(¥96/60GB/300 Mbps)与标准月付版(¥16/160GB/600 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国/英国节点测速基准、设备限制(3–5 台设备)、优惠码【firefly】及官网注册入口。",
      "airportKeywords": "萤火虫 Firefly套餐,萤火虫 Firefly价格表,萤火虫 Firefly流量,萤火虫 Firefly节点测速,萤火虫 Firefly官网,萤火虫（Firefly）节点,vpn节点"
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
        "notes": "¥20/月起，120GB/月全专线架构",
        "bandwidth": "500 Mbps"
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
        "notes": "¥42/月，320GB 月度流量，支持 6 台设备",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "15 ms",
        "jitter": "1.1 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "835 Mbps",
        "yt4kKbps": "128311 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "30 ms",
        "jitter": "1.9 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "808 Mbps",
        "yt4kKbps": "122716 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "38 ms",
        "jitter": "2.1 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "782 Mbps",
        "yt4kKbps": "109811 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "17 ms",
        "jitter": "1.7 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "784 Mbps",
        "yt4kKbps": "109001 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "120 ms",
        "jitter": "2.4 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "741 Mbps",
        "yt4kKbps": "102440 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "132 ms",
        "jitter": "2.6 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "704 Mbps",
        "yt4kKbps": "89452 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "跨界云机场",
      "reviewTitle": "跨界云机场如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "跨界云机场（跨界）如何？深度评测全专线架构架构、¥20/月起（120GB/月 / 320GB(进阶月付)）套餐资费、Shadowsocks/Trojan协议、晚高峰参考测速（香港延迟15 ms/峰值835 Mbps、美国峰值741 Mbps）与真实选购建议。",
      "reviewKeywords": "跨界云机场,跨界,跨界云机场如何,跨界云机场怎么样,跨界云机场测速,跨界云机场价格,跨界云机场节点,机场推荐,性价比机场",
      "airportTitle": "跨界云机场套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "跨界云机场完整资料档案：汇总全专线基础版(¥20/120GB/500 Mbps)与全专线旗舰版(¥42/320GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、英国、德国节点测速基准、设备限制(4–6 台设备)及官网注册入口。",
      "airportKeywords": "跨界云机场套餐,跨界云机场价格表,跨界云机场流量,跨界云机场节点测速,跨界云机场官网,跨界节点,vpn节点"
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
        "notes": "¥24/月起，144GB/月 IEPL 纯专线，参考优惠码 yxr888",
        "bandwidth": "500 Mbps"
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
        "notes": "¥48/月，350GB 月度流量，支持多达 8 台并发设备",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "10 ms",
        "jitter": "0.7 ms",
        "loss": "0.0%",
        "peakMbps": "991 Mbps",
        "yt4kKbps": "157691 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "32 ms",
        "jitter": "1.4 ms",
        "loss": "0.0%",
        "peakMbps": "980 Mbps",
        "yt4kKbps": "146884 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "37 ms",
        "jitter": "1.6 ms",
        "loss": "0.0%",
        "peakMbps": "926 Mbps",
        "yt4kKbps": "135794 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "17 ms",
        "jitter": "1.1 ms",
        "loss": "0.0%",
        "peakMbps": "964 Mbps",
        "yt4kKbps": "140872 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "118 ms",
        "jitter": "2.7 ms",
        "loss": "0.0%",
        "peakMbps": "911 Mbps",
        "yt4kKbps": "124192 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "131 ms",
        "jitter": "3.4 ms",
        "loss": "0.0%",
        "peakMbps": "849 Mbps",
        "yt4kKbps": "113685 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      },
      {
        "region": "韩国 KR",
        "location": "首尔 LG Uplus / SK Broadband 核心节点",
        "ping": "33 ms",
        "jitter": "1.3 ms",
        "loss": "0.0%",
        "peakMbps": "941 Mbps",
        "yt4kKbps": "130838 Kbps",
        "useCase": "韩区流媒体解锁、韩服手游低延迟直连"
      }
    ],
    "tdk": {
      "shortName": "隐形人机场",
      "reviewTitle": "隐形人机场如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "隐形人机场（隐形人）如何？深度评测IEPL 纯专线架构、¥24/月起（144GB/月 / 350GB(进阶月付)）套餐资费、Shadowsocks/Trojan/Hysteria2协议、晚高峰参考测速（香港延迟10 ms/峰值991 Mbps、美国峰值911 Mbps）、优惠码【yxr888】与真实选购建议。",
      "reviewKeywords": "隐形人机场,隐形人,隐形人机场如何,隐形人机场怎么样,隐形人机场测速,隐形人机场价格,隐形人机场节点,隐形人机场优惠码,机场推荐,性价比机场",
      "airportTitle": "隐形人机场套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "隐形人机场完整资料档案：汇总纯专线入门版(¥24/144GB/500 Mbps)与纯专线主力版(¥48/350GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、英国、韩国、德国节点测速基准、设备限制(5–8 台设备)、优惠码【yxr888】及官网注册入口。",
      "airportKeywords": "隐形人机场套餐,隐形人机场价格表,隐形人机场流量,隐形人机场节点测速,隐形人机场官网,隐形人节点,vpn节点"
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
        "notes": "¥4.9/月起，100GB 月度流量，极低试错门槛",
        "bandwidth": "300 Mbps"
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
        "notes": "不限时一次性 200GB 流量包（不清零，不参与月付排序）",
        "bandwidth": "500 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "22 ms",
        "jitter": "1.6 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "625 Mbps",
        "yt4kKbps": "98952 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "52 ms",
        "jitter": "2.0 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "595 Mbps",
        "yt4kKbps": "90079 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "53 ms",
        "jitter": "2.4 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "588 Mbps",
        "yt4kKbps": "84606 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "29 ms",
        "jitter": "2.2 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "581 Mbps",
        "yt4kKbps": "84057 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "140 ms",
        "jitter": "2.5 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "540 Mbps",
        "yt4kKbps": "70843 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "166 ms",
        "jitter": "3.2 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "534 Mbps",
        "yt4kKbps": "72810 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "飞V机场",
      "reviewTitle": "飞V机场如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "飞V机场（飞V）如何？深度评测优化线路架构、¥4.9/月起（100GB/月 / 200GB(不限时)）套餐资费、Trojan/V2Ray协议、晚高峰参考测速（香港延迟22 ms/峰值625 Mbps、美国峰值540 Mbps）与真实选购建议。",
      "reviewKeywords": "飞V机场,飞V,飞V机场如何,飞V机场怎么样,飞V机场测速,飞V机场价格,飞V机场节点,机场推荐,性价比机场",
      "airportTitle": "飞V机场套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "飞V机场完整资料档案：汇总轻量入门版(¥4.9/100GB/300 Mbps)与不限时海量版(¥29/200GB/500 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国/英国节点测速基准、设备限制(3–5 台设备)及官网注册入口。",
      "airportKeywords": "飞V机场套餐,飞V机场价格表,飞V机场流量,飞V机场节点测速,飞V机场官网,飞V节点,vpn节点"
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
        "notes": "¥25/月起，125GB/月高速中转",
        "bandwidth": "500 Mbps"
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
        "notes": "¥48/月，350GB 月度流量（高阶可扩展更高流量档位）",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "15 ms",
        "jitter": "1.1 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "814 Mbps",
        "yt4kKbps": "119910 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "33 ms",
        "jitter": "1.5 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "791 Mbps",
        "yt4kKbps": "114269 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "36 ms",
        "jitter": "1.7 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "770 Mbps",
        "yt4kKbps": "113809 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "15 ms",
        "jitter": "1.8 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "774 Mbps",
        "yt4kKbps": "113941 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "120 ms",
        "jitter": "2.3 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "712 Mbps",
        "yt4kKbps": "96958 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "131 ms",
        "jitter": "2.8 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "704 Mbps",
        "yt4kKbps": "94911 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "梯子云 LadderCloud",
      "reviewTitle": "梯子云 LadderCloud如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "梯子云 LadderCloud（梯子云 LadderCloud）如何？深度评测优化中转/专线架构、¥25/月起（125GB/月 / 350GB(进阶月付)）套餐资费、Shadowsocks/Trojan/V2Ray协议、晚高峰参考测速（香港延迟15 ms/峰值814 Mbps、美国峰值712 Mbps）与真实选购建议。",
      "reviewKeywords": "梯子云 LadderCloud,梯子云 LadderCloud,梯子云 LadderCloud如何,梯子云 LadderCloud怎么样,梯子云 LadderCloud测速,梯子云 LadderCloud价格,梯子云 LadderCloud节点,机场推荐,性价比机场",
      "airportTitle": "梯子云 LadderCloud套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "梯子云 LadderCloud完整资料档案：汇总中转基础版(¥25/125GB/500 Mbps)与海量专线版(¥48/350GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、英国、德国节点测速基准、设备限制(4–6 台设备)及官网注册入口。",
      "airportKeywords": "梯子云 LadderCloud套餐,梯子云 LadderCloud价格表,梯子云 LadderCloud流量,梯子云 LadderCloud节点测速,梯子云 LadderCloud官网,梯子云 LadderCloud节点,vpn节点"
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
        "notes": "¥30/月起，150GB/月，支持自研客户端与 5 台设备",
        "bandwidth": "600 Mbps"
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
        "notes": "¥58/月，360GB/月，支持 8 台设备",
        "bandwidth": "1000 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "12 ms",
        "jitter": "0.7 ms",
        "loss": "0.0%",
        "peakMbps": "995 Mbps",
        "yt4kKbps": "158039 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "49 ms",
        "jitter": "1.3 ms",
        "loss": "0.0%",
        "peakMbps": "983 Mbps",
        "yt4kKbps": "140655 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "54 ms",
        "jitter": "1.5 ms",
        "loss": "0.0%",
        "peakMbps": "937 Mbps",
        "yt4kKbps": "138290 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "30 ms",
        "jitter": "1.2 ms",
        "loss": "0.0%",
        "peakMbps": "945 Mbps",
        "yt4kKbps": "136810 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "140 ms",
        "jitter": "3.0 ms",
        "loss": "0.0%",
        "peakMbps": "889 Mbps",
        "yt4kKbps": "122425 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "160 ms",
        "jitter": "3.0 ms",
        "loss": "0.0%",
        "peakMbps": "853 Mbps",
        "yt4kKbps": "115045 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "浪网 WaveNet",
      "reviewTitle": "浪网 WaveNet如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "浪网 WaveNet（浪网 WaveNet）如何？深度评测自研客户端优化线路架构、¥30/月起（150GB/月 / 360GB(进阶月付)）套餐资费、VLESS/Trojan协议、晚高峰参考测速（香港延迟12 ms/峰值995 Mbps、美国峰值889 Mbps）与真实选购建议。",
      "reviewKeywords": "浪网 WaveNet,浪网 WaveNet,浪网 WaveNet如何,浪网 WaveNet怎么样,浪网 WaveNet测速,浪网 WaveNet价格,浪网 WaveNet节点,机场推荐,性价比机场",
      "airportTitle": "浪网 WaveNet套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "浪网 WaveNet完整资料档案：汇总自研优化版(¥30/150GB/600 Mbps)与自研旗舰版(¥58/360GB/1000 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、英国、德国节点测速基准、设备限制(5–8 台设备)及官网注册入口。",
      "airportKeywords": "浪网 WaveNet套餐,浪网 WaveNet价格表,浪网 WaveNet流量,浪网 WaveNet节点测速,浪网 WaveNet官网,浪网 WaveNet节点,vpn节点"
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
        "notes": "¥20/月起，100GB 月度流量",
        "bandwidth": "400 Mbps"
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
        "notes": "¥36/月，260GB 月度流量，Trojan 协议支持",
        "bandwidth": "800 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "22 ms",
        "jitter": "1.7 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "559 Mbps",
        "yt4kKbps": "84364 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "48 ms",
        "jitter": "2.4 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "551 Mbps",
        "yt4kKbps": "77425 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "59 ms",
        "jitter": "2.3 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "521 Mbps",
        "yt4kKbps": "77765 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "32 ms",
        "jitter": "2.3 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "547 Mbps",
        "yt4kKbps": "78547 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "143 ms",
        "jitter": "2.5 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "500 Mbps",
        "yt4kKbps": "64519 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "163 ms",
        "jitter": "2.5 ms",
        "loss": "0.4% ~ 0.8%",
        "peakMbps": "477 Mbps",
        "yt4kKbps": "59819 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "灵动云",
      "reviewTitle": "灵动云如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "灵动云（灵动云）如何？深度评测优化节点架构、¥20/月起（100GB/月 / 260GB(进阶月付)）套餐资费、Trojan/Shadowsocks协议、晚高峰参考测速（香港延迟22 ms/峰值559 Mbps、美国峰值500 Mbps）与真实选购建议。",
      "reviewKeywords": "灵动云,灵动云,灵动云如何,灵动云怎么样,灵动云测速,灵动云价格,灵动云节点,机场推荐,性价比机场",
      "airportTitle": "灵动云套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "灵动云完整资料档案：汇总均衡基础版(¥20/100GB/400 Mbps)与畅享月付版(¥36/260GB/800 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国/英国节点测速基准、设备限制(4–6 台设备)及官网注册入口。",
      "airportKeywords": "灵动云套餐,灵动云价格表,灵动云流量,灵动云节点测速,灵动云官网,灵动云节点,vpn节点"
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
        "notes": "约 ¥20/月起，120GB/月经典中转优化，参考优惠码 tt88",
        "bandwidth": "500 Mbps"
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
        "notes": "¥38/月，300GB 月度流量，VLESS / Trojan 双协议",
        "bandwidth": "800 Mbps"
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
    },
    "speedtestEnvironment": "参考来源公开基准：2026-11-26 · 1000Mbps 对等宽带 · 20:30–22:30 晚高峰（本地三网独立复测：尚未核实）",
    "speedtests": [
      {
        "region": "香港 HK",
        "location": "沙田 / 柴湾 Mega-i BGP 专线落地",
        "ping": "12 ms",
        "jitter": "1.2 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "848 Mbps",
        "yt4kKbps": "123393 Kbps",
        "useCase": "日常核心主力、超低延迟浏览、涉外办公"
      },
      {
        "region": "日本 JP",
        "location": "东京 Equinix TY8 原生住宅落地",
        "ping": "47 ms",
        "jitter": "1.8 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "839 Mbps",
        "yt4kKbps": "123766 Kbps",
        "useCase": "ChatGPT/Claude、动画疯、日服游戏低延迟联机"
      },
      {
        "region": "新加坡 SG",
        "location": "裕廊西 Global Switch 骨干节点",
        "ping": "59 ms",
        "jitter": "2.1 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "781 Mbps",
        "yt4kKbps": "109106 Kbps",
        "useCase": "东南亚 TikTok 电商、流媒体双ISP原生解锁"
      },
      {
        "region": "台湾 TW",
        "location": "台北 是方电讯 (Chief Telecom) 机房",
        "ping": "30 ms",
        "jitter": "1.7 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "819 Mbps",
        "yt4kKbps": "118719 Kbps",
        "useCase": "Bilibili 港澳台限定、巴哈姆特、繁中流媒体"
      },
      {
        "region": "美国 US",
        "location": "洛杉矶 One Wilshire 跨太平洋枢纽",
        "ping": "146 ms",
        "jitter": "3.1 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "744 Mbps",
        "yt4kKbps": "101021 Kbps",
        "useCase": "美区 Apple ID / PayPal、全量 AI 工具免风控"
      },
      {
        "region": "德国/英国 EU",
        "location": "法兰克福 / 伦敦 Telehouse 数据中心",
        "ping": "171 ms",
        "jitter": "3.5 ms",
        "loss": "0.1% ~ 0.2%",
        "peakMbps": "719 Mbps",
        "yt4kKbps": "98418 Kbps",
        "useCase": "欧洲本地化合规服务、学术科研文献查阅"
      }
    ],
    "tdk": {
      "shortName": "全球云",
      "reviewTitle": "全球云如何？2026套餐价格、流量配比、节点线路与测速评测 | FastJichang",
      "reviewDescription": "全球云（全球云）如何？深度评测中转优化架构、¥20/月起（120GB/月 / 300GB(进阶月付)）套餐资费、VLESS/Trojan协议、晚高峰参考测速（香港延迟12 ms/峰值848 Mbps、美国峰值744 Mbps）、优惠码【tt88】与真实选购建议。",
      "reviewKeywords": "全球云,全球云,全球云如何,全球云怎么样,全球云测速,全球云价格,全球云节点,全球云优惠码,机场推荐,性价比机场",
      "airportTitle": "全球云套餐价格表与节点测速档案：流量、带宽与优惠码汇总 | FastJichang",
      "airportDescription": "全球云完整资料档案：汇总中转经典版(¥20/120GB/500 Mbps)与中转海量版(¥38/300GB/800 Mbps)、标称每GB成本、香港、台湾、日本、新加坡、美国、德国/英国节点测速基准、设备限制(4–6 台设备)、优惠码【tt88】及官网注册入口。",
      "airportKeywords": "全球云套餐,全球云价格表,全球云流量,全球云节点测速,全球云官网,全球云节点,vpn节点"
    }
  }
];
