export type BillingCycle = "weekly" | "monthly" | "yearly" | "biennial" | "free";

export interface Plan {
  name: string;
  price: number;
  currency: "USD" | "EUR" | "CNY";
  billingCycle: BillingCycle;
  /** Monthly data allowance in GB; null means unlimited bandwidth. */
  trafficGB: number | null;
  /** Traffic multiplier used by metered proxy/airport nodes (1 = no multiplier). */
  multiplier?: number;
  /** Effective monthly cost in original currency for comparison transparency. */
  effectiveMonthlyPrice: number;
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

  /** Transparent verification notes separating official claims from unverified mainland tests. */
  verificationNotes: {
    officialFacts: string[];
    unverifiedItems: string[];
  };
}

/**
 * Computes effective per-GB cost when a plan has a metered GB cap.
 * Returns null for unlimited plans or unverified entries.
 */
export function calculateCostPerGB(plan: Plan): number | null {
  if (plan.trafficGB === null || plan.trafficGB <= 0) {
    return null;
  }
  const multiplier = plan.multiplier && plan.multiplier > 0 ? plan.multiplier : 1;
  const usableGB = plan.trafficGB / multiplier;
  if (usableGB <= 0) {
    return null;
  }
  return Number((plan.effectiveMonthlyPrice / usableGB).toFixed(4));
}

export const airports: Airport[] = [
  {
    id: "mullvad-vpn",
    name: "Mullvad VPN",
    slug: "mullvad-vpn",
    category: "commercial-vpn",
    description:
      "总部位于瑞典的高透明度商业 VPN，采用统一 €5/月固定费率、无需邮箱注册与自动续费机制，主打 WireGuard 协议与独立安全审计。",
    officialUrl: "https://mullvad.net",
    startingPrice: 5,
    currency: "EUR",
    plans: [
      {
        name: "标准月付（统一费率）",
        price: 5,
        currency: "EUR",
        billingCycle: "monthly",
        trafficGB: null,
        effectiveMonthlyPrice: 5,
        deviceLimit: "5 台设备",
        notes: "官方无长期捆绑折扣；使用加密货币支付可享官方 10% 减免（约 €4.50/月）"
      }
    ],
    protocols: ["WireGuard", "OpenVPN"],
    regions: ["欧洲多国", "北美", "日本", "新加坡", "澳大利亚等（以官方服务器列表为准）"],
    deviceLimit: "5 台设备同时在线",
    aiSupport: ["尚未核实（海外节点访问通用性取决于具体出口 IP 风控状态）"],
    streamingSupport: ["官方定位偏向隐私保护，非专门流媒体解锁服务；具体平台支持尚未核实"],
    advantages: [
      "定价极简透明：€5/月固定价格，无首年低价续费涨价套路",
      "无需邮箱或手机号即可生成账户编号，支持现金与加密货币付款",
      "全线支持 WireGuard 协议，客户端开源并经过第三方独立安全审计"
    ],
    disadvantages: [
      "不提供永久免费方案，也无多年付折上折",
      "并非专为流媒体解锁或跨境专线中转优化，中国大陆直连可用性尚未核实"
    ],
    suitableFor: ["注重隐私匿名性用户", "厌恶长期捆绑与续费涨价的短期月付用户", "偏好 WireGuard 开源客户端的技术用户"],
    sources: [
      "Mullvad VPN 官方定价与服务说明 (mullvad.net)",
      "公开 WireGuard 协议与安全审计资料"
    ],
    lastVerified: "2026-12-04",
    testStatus: "official-data",
    verificationNotes: {
      officialFacts: [
        "€5/月统一定价且无长期合约折扣",
        "支持 WireGuard 与 OpenVPN 协议",
        "支持 5 台设备，加密货币支付享 10% 折扣"
      ],
      unverifiedItems: [
        "中国大陆本地网络环境下的直连连通率与晚高峰速率尚未核实",
        "Netflix / Disney+ / ChatGPT 特定出口 IP 实时风控通过率尚未核实"
      ]
    }
  },
  {
    id: "proton-vpn",
    name: "Proton VPN",
    slug: "proton-vpn",
    category: "commercial-vpn",
    description:
      "瑞士隐私生态团队推出的 VPN 服务，提供不限流量的永久免费基础层，以及覆盖 140+ 国家/地区的 Plus 付费方案与 Stealth 混淆协议。",
    officialUrl: "https://protonvpn.com",
    startingPrice: 0,
    currency: "USD",
    plans: [
      {
        name: "Proton Free（永久免费层）",
        price: 0,
        currency: "USD",
        billingCycle: "free",
        trafficGB: null,
        effectiveMonthlyPrice: 0,
        deviceLimit: "1 台设备",
        notes: "官方声明不限流量，但仅限 1 台设备、随机分配约 10 国节点，不支持流媒体解锁与 P2P"
      },
      {
        name: "VPN Plus（按月付费）",
        price: 9.99,
        currency: "USD",
        billingCycle: "monthly",
        trafficGB: null,
        effectiveMonthlyPrice: 9.99,
        deviceLimit: "10 台设备",
        notes: "30 天退款保证；支持 NetShield 广告拦截与 Secure Core"
      },
      {
        name: "VPN Plus（1 年付折算）",
        price: 47.88,
        currency: "USD",
        billingCycle: "yearly",
        trafficGB: null,
        effectiveMonthlyPrice: 3.99,
        deviceLimit: "10 台设备",
        notes: "官方约 $3.99/月（按年预付，具体以结账页面活动为准）"
      },
      {
        name: "VPN Plus（2 年付折算）",
        price: 83.76,
        currency: "USD",
        billingCycle: "biennial",
        trafficGB: null,
        effectiveMonthlyPrice: 3.49,
        deviceLimit: "10 台设备",
        notes: "官方约 $3.49/月（24 个月预付期优惠价）"
      }
    ],
    protocols: ["WireGuard", "OpenVPN", "IKEv2", "Stealth"],
    regions: ["免费版：约 10 国随机节点", "Plus 版：140+ 国家/地区 20,000+ 服务器（官方公布）"],
    deviceLimit: "免费版 1 台 / Plus 版 10 台设备",
    aiSupport: ["Plus 节点覆盖欧美日新等主要地区；具体账户风控情况尚未核实"],
    streamingSupport: ["官方声明 Plus 方案支持 Netflix、Disney+、Prime Video 等主流流媒体；免费版不支持"],
    advantages: [
      "少数提供不限流量永久免费层的正规商业 VPN，适合零成本验证基础功能",
      "Plus 方案支持高达 10 台设备，配备 NetShield DNS 过滤与 Secure Core 多跳",
      "开源客户端与严格无日志审计记录公开可查"
    ],
    disadvantages: [
      "单月订阅价格（$9.99/月）明显高于 1 年/2 年预付方案",
      "免费版无法自选节点且不支持流媒体",
      "复杂网络环境下的 Stealth 协议实际连通率尚未核实"
    ],
    suitableFor: ["希望先用免费不限流量版入门的新手", "需要 10 台设备共享的长周期用户", "重视瑞士隐私法规与开源审计的群体"],
    sources: [
      "Proton VPN 官方定价与方案对比页面 (protonvpn.com)",
      "Proton VPN Plus 与 Free 功能公开说明"
    ],
    lastVerified: "2026-12-04",
    testStatus: "official-data",
    verificationNotes: {
      officialFacts: [
        "Free 方案 $0、不限流量、限 1 台设备、约 10 国自动选节点",
        "Plus 方案支持 10 台设备、140+ 国家、月付 $9.99 / 1 年约 $3.99/月 / 2 年约 $3.49/月",
        "提供 30 天退款政策与 NetShield、Secure Core 功能"
      ],
      unverifiedItems: [
        "中国大陆宽带直连 Stealth 协议稳定性与实际带宽尚未核实",
        "各地区节点流媒体 4K 解锁实测结果尚未核实"
      ]
    }
  },
  {
    id: "ivpn",
    name: "IVPN",
    slug: "ivpn",
    category: "commercial-vpn",
    description:
      "以极高隐私透明度和独立安全审计著称的 VPN 服务商，支持 1 周短期试用付费（$2 起）、无邮箱注册、多跳路由与反追踪过滤。",
    officialUrl: "https://www.ivpn.net",
    startingPrice: 2,
    currency: "USD",
    plans: [
      {
        name: "Standard（1 周试用）",
        price: 2,
        currency: "USD",
        billingCycle: "weekly",
        trafficGB: null,
        effectiveMonthlyPrice: 8,
        deviceLimit: "5 台设备",
        notes: "官方提供 $2/周低门槛短期方案，适合短期出差或测试"
      },
      {
        name: "Standard（1 个月）",
        price: 6,
        currency: "USD",
        billingCycle: "monthly",
        trafficGB: null,
        effectiveMonthlyPrice: 6,
        deviceLimit: "5 台设备",
        notes: "包含 WireGuard（含抗量子选项）、混淆协议、SOCKS5 代理与 AntiTracker"
      },
      {
        name: "Standard（1 年付）",
        price: 60,
        currency: "USD",
        billingCycle: "yearly",
        trafficGB: null,
        effectiveMonthlyPrice: 5,
        deviceLimit: "5 台设备",
        notes: "折合 $5/月，30 天退款保障"
      },
      {
        name: "Pro Suite（1 年付）",
        price: 100,
        currency: "USD",
        billingCycle: "yearly",
        trafficGB: null,
        effectiveMonthlyPrice: 8.33,
        deviceLimit: "10 台设备",
        notes: "含 modDNS、Mailx 与 Portmaster Pro 防火墙套件"
      }
    ],
    protocols: ["WireGuard", "OpenVPN", "Obfuscation (obfsproxy/V2Ray 选项以客户端为准)"],
    regions: ["美洲、欧洲、亚太多个合规数据中心节点（以官网实时状态页为准）"],
    deviceLimit: "Standard / Plus 5 台；Pro Suite 10 台",
    aiSupport: ["尚未核实"],
    streamingSupport: ["官方明确不以流媒体解锁作为主打卖点，具体解锁状态尚未核实"],
    advantages: [
      "提供 $2/周的极低门槛短期付费选项，试错成本远低于按年预付产品",
      "无需提供邮箱即可注册，支持现金、Monero 与比特币付款",
      "公开第三方审计报告、开源代码及硬件节点透明度信息"
    ],
    disadvantages: [
      "节点国家数量少于大型商业 VPN，不主打流媒体营销",
      "国内直连混淆效果与实时延迟尚未核实"
    ],
    suitableFor: ["安全研究员与开发者", "仅需 1 周短期使用的临时需求", "看重透明度报告与无邮箱注册的用户"],
    sources: [
      "IVPN 官方定价与套餐对比页面 (ivpn.net)",
      "IVPN 公开隐私架构与多跳技术文档"
    ],
    lastVerified: "2026-12-04",
    testStatus: "official-data",
    verificationNotes: {
      officialFacts: [
        "Standard 套餐提供 $2/周、$6/月、$60/年三种周期，支持 5 台设备",
        "Pro Suite 支持 10 台设备，$10/月或 $100/年",
        "支持 WireGuard、Multi-hop、SOCKS5 与 AntiTracker"
      ],
      unverifiedItems: [
        "亚太节点晚高峰丢包率与本地测速数据尚未核实",
        "特定 AI 平台与流媒体网站解锁结果尚未核实"
      ]
    }
  },
  {
    id: "windscribe",
    name: "Windscribe",
    slug: "windscribe",
    category: "commercial-vpn",
    description:
      "加拿大隐私工具服务商，拥有业内少见的 10GB/月免费额度（确认邮箱后）、不限同时连接设备数，以及 $1/地区的 Build-A-Plan 灵活定制套餐。",
    officialUrl: "https://windscribe.com",
    startingPrice: 0,
    currency: "USD",
    plans: [
      {
        name: "Free（免费版·确认邮箱）",
        price: 0,
        currency: "USD",
        billingCycle: "free",
        trafficGB: 10,
        multiplier: 1,
        effectiveMonthlyPrice: 0,
        deviceLimit: "不限设备数",
        notes: "仅注册默认 2GB/月，验证邮箱后提升至 10GB/月；开放约 10 国免费节点"
      },
      {
        name: "Build-A-Plan（自定义选区起步）",
        price: 3,
        currency: "USD",
        billingCycle: "monthly",
        trafficGB: null,
        effectiveMonthlyPrice: 3,
        deviceLimit: "不限设备数",
        notes: "官方规则为 $1/国家地区/月，最低消费 $3/月（可选 2 个地区 + $1 不限流量/R.O.B.E.R.T. 附加包，或 3 个地区）"
      },
      {
        name: "Pro（年付折算）",
        price: 69,
        currency: "USD",
        billingCycle: "yearly",
        trafficGB: null,
        effectiveMonthlyPrice: 5.75,
        deviceLimit: "不限设备数",
        notes: "覆盖 69+ 国家 112+ 城市，不限流量与设备数，支持手动导出 WireGuard/OpenVPN 配置"
      },
      {
        name: "Pro（月付）",
        price: 9,
        currency: "USD",
        billingCycle: "monthly",
        trafficGB: null,
        effectiveMonthlyPrice: 9,
        deviceLimit: "不限设备数",
        notes: "无长期绑定，完整解锁 R.O.B.E.R.T. 拦截与临时端口转发"
      }
    ],
    protocols: ["WireGuard", "OpenVPN", "IKEv2", "Stealth / WStunnel"],
    regions: ["免费版：约 10 国", "Pro 版：69+ 国家 / 112+ 城市（官方公布）"],
    deviceLimit: "不限同时在线设备数量",
    aiSupport: ["支持自定义选区（如美国/日本/新加坡），具体账户风控通过率尚未核实"],
    streamingSupport: ["支持部分流媒体区域解锁，具体 4K 流畅度尚未核实"],
    advantages: [
      "不限制同时连接设备数，适合多终端家庭或工作室场景",
      "Build-A-Plan 支持按需购买单一国家地区（最低 $3/月），预算灵活",
      "免费版提供 10GB/月流量且可随时体验基础连接"
    ],
    disadvantages: [
      "Build-A-Plan 不支持临时端口转发，且导出配置仅限已购地区",
      "各运营商本地直连表现尚未核实"
    ],
    suitableFor: ["多设备同时在线用户", "仅需要 1–2 个固定国家节点的低预算用户", "想先用 10GB 免费额度测试的新手"],
    sources: [
      "Windscribe 官方定价与 Build-A-Plan 说明 (windscribe.com)",
      "Windscribe Free vs Pro 官方功能对照"
    ],
    lastVerified: "2026-12-04",
    testStatus: "official-data",
    verificationNotes: {
      officialFacts: [
        "Free 方案确认邮箱后每月 10GB（未确认 2GB），不限设备数",
        "Build-A-Plan 为 $1/地区/月、最低 $3/月，可加 $1/月升级不限流量",
        "Pro 官方标准价格为 $9/月 或 $69/年（$5.75/月）"
      ],
      unverifiedItems: [
        "WStunnel/Stealth 在复杂网络下的实际吞吐量尚未核实",
        "日本/新加坡节点晚高峰延迟尚未核实"
      ]
    }
  },
  {
    id: "surfshark",
    name: "Surfshark",
    slug: "surfshark",
    category: "commercial-vpn",
    description:
      "主打不限同时在线设备数与长周期低月均费率的国际 VPN 品牌，提供 Starter、One 与 One+ 三档安全订阅组合，全系支持 WireGuard。",
    officialUrl: "https://surfshark.com",
    startingPrice: 2.49,
    currency: "USD",
    plans: [
      {
        name: "Starter（2 年周期首期参考价）",
        price: 59.76,
        currency: "USD",
        billingCycle: "biennial",
        trafficGB: null,
        effectiveMonthlyPrice: 2.49,
        deviceLimit: "不限设备数",
        notes: "2 年一次性预付（促销期常约 $2.49/月起）；注意：首期结束后按标准原价自动续费"
      },
      {
        name: "Starter（1 年周期参考价）",
        price: 35.88,
        currency: "USD",
        billingCycle: "yearly",
        trafficGB: null,
        effectiveMonthlyPrice: 2.99,
        deviceLimit: "不限设备数",
        notes: "按年一次性预付（官网活动通常 $2.99–$3.39/月区间）"
      },
      {
        name: "Starter（按月付费）",
        price: 16.45,
        currency: "USD",
        billingCycle: "monthly",
        trafficGB: null,
        effectiveMonthlyPrice: 16.45,
        deviceLimit: "不限设备数",
        notes: "单月付费门槛较高（约 $16.45–$18.95/月），仅适合短期刚需；30 天退款保障"
      }
    ],
    protocols: ["WireGuard", "OpenVPN", "IKEv2"],
    regions: ["覆盖 100+ 国家/地区（以官方节点列表为准）"],
    deviceLimit: "不限同时在线设备数量",
    aiSupport: ["具备欧美主流地区节点，IP 纯净度与 AI 风控状态尚未核实"],
    streamingSupport: ["官方宣称支持主流流媒体平台，实际地区解锁表现尚未核实"],
    advantages: [
      "全套餐不限同时连接设备数，多设备分摊成本较低",
      "2 年期首付折算月均成本低（约 $2.49/月起），包含 CleanWeb 广告拦截",
      "支持 WireGuard 协议，全平台客户端图形界面完善，对新手友好"
    ],
    disadvantages: [
      "单月短付价格高达 $16+，对只想月付试用的用户极不友好",
      "长周期方案到期后默认按较高标准费率续费，需手动留意续费提醒",
      "中国大陆本地网络直接连通率尚未核实"
    ],
    suitableFor: ["确定需要 1–2 年长周期且多设备共享的海外或跨境用户", "注重图形客户端易用性的新手"],
    sources: [
      "Surfshark 官方套餐定价与协议说明 (surfshark.com)",
      "Surfshark 2026 公开费率与续费条款"
    ],
    lastVerified: "2026-12-04",
    testStatus: "official-data",
    verificationNotes: {
      officialFacts: [
        "全方案支持不限设备连接与 WireGuard 协议",
        "Starter 2 年首期参考约 $2.49/月、月付约 $16.45+/月，支持 30 天退款",
        "长周期优惠仅限首期，续费将恢复常规价格"
      ],
      unverifiedItems: [
        "中国大陆网络直连可用性与晚高峰稳定性尚未核实",
        "特定流媒体平台实时解锁成功率尚未核实"
      ]
    }
  }
];
