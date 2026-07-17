// KPL Manager — team & player data
//
// Team names and starting-five lineups are drawn from public 2026 KPL Summer
// Split reporting (news coverage around the June 2026 roster announcements).
// Overall ratings, market values and a handful of unconfirmed roster slots
// (marked isPlaceholder: true) are game abstractions invented for this sim —
// KPL clubs don't publish official "ratings" or transfer fees, and a few
// clubs (Wolves, LGD·NBW, WST) hadn't had their full lineups reported at
// research time, so those slots are filled with generic placeholders.
//
// Positions (KPL / Honor of Kings lane roles):
//   BARON  - 对抗路 (Baron/clash lane, bruiser)
//   JUNGLE - 打野
//   MID    - 中路
//   FARM   - 发育路 (farm lane, marksman)
//   ROAM   - 游走 (roam/support)

const POSITIONS = ["BARON", "JUNGLE", "MID", "FARM", "ROAM"];

const POSITION_LABELS = {
  BARON: "对抗路",
  JUNGLE: "打野",
  MID: "中路",
  FARM: "发育路",
  ROAM: "游走",
};

const TEAMS = [
  { id: "ag", name: "成都AG超玩会", short: "AG", tier: "S", color: "#e63946" },
  { id: "drg", name: "佛山DRG", short: "DRG", tier: "A", color: "#f4a261" },
  { id: "dyg", name: "深圳DYG", short: "DYG", tier: "A", color: "#2a9d8f" },
  { id: "edgm", name: "上海EDG.M", short: "EDG.M", tier: "A", color: "#264653" },
  { id: "estar", name: "武汉eStarPro", short: "eStarPro", tier: "S", color: "#e76f51" },
  { id: "hero", name: "南通Hero久竞", short: "Hero久竞", tier: "A", color: "#8ecae6" },
  { id: "jdg", name: "北京JDG", short: "JDG", tier: "S", color: "#023047" },
  { id: "ksg", name: "杭州KSG", short: "KSG", tier: "S", color: "#ffb703" },
  { id: "wolves", name: "重庆狼队", short: "狼队", tier: "B", color: "#6d597a" },
  { id: "lgdnbw", name: "杭州LGD·NBW", short: "LGD·NBW", tier: "B", color: "#b56576" },
  { id: "rngm", name: "上海RNG.M", short: "RNG.M", tier: "A", color: "#003049" },
  { id: "rwx", name: "济南RW侠", short: "RW侠", tier: "A", color: "#d62828" },
  { id: "syg", name: "SYG", short: "SYG", tier: "B", color: "#606c38" },
  { id: "tes", name: "长沙滔搏TES.A", short: "TES.A", tier: "S", color: "#283618" },
  { id: "ttg", name: "广州TTG", short: "TTG", tier: "A", color: "#7209b7" },
  { id: "wb", name: "北京WB", short: "WB", tier: "S", color: "#c1121f" },
  { id: "we", name: "西安WE", short: "WE", tier: "A", color: "#3a86ff" },
  { id: "wst", name: "深圳WST", short: "WST", tier: "B", color: "#495057" },
];

const TIER_BASE = { S: 88, A: 83, B: 78 };

let _pid = 0;
function P(teamId, position, name, overallOffset = 0, opts = {}) {
  _pid += 1;
  const team = TEAMS.find((t) => t.id === teamId);
  const base = TIER_BASE[team.tier];
  const overall = Math.max(60, Math.min(97, base + overallOffset));
  const value = Math.round(((overall - 55) ** 2) / 2) * 10; // in 万 (10k CNY), flavor only
  return {
    id: `p${_pid}`,
    name,
    teamId,
    position,
    overall,
    value,
    isPlaceholder: !!opts.placeholder,
  };
}

const PLAYERS = [
  // 成都AG超玩会
  P("ag", "BARON", "轩染", 4),
  P("ag", "JUNGLE", "钟意", 3),
  P("ag", "MID", "长生", 5),
  P("ag", "FARM", "一诺", 2),
  P("ag", "ROAM", "大帅", 2),

  // 佛山DRG
  P("drg", "BARON", "花缘", 1),
  P("drg", "JUNGLE", "小小阳", 2),
  P("drg", "MID", "柚子", 1),
  P("drg", "MID", "早点", 0),
  P("drg", "MID", "花椒", 0),
  P("drg", "FARM", "梦岚", 2),
  P("drg", "ROAM", "子阳", 0),
  P("drg", "ROAM", "呆呆", 0),
  P("drg", "ROAM", "源", -1),

  // 深圳DYG
  P("dyg", "BARON", "小乐", 1),
  P("dyg", "JUNGLE", "方羽", 0),
  P("dyg", "MID", "向鱼", 2),
  P("dyg", "FARM", "钎城", 1),
  P("dyg", "ROAM", "落空", 0),

  // 上海EDG.M
  P("edgm", "BARON", "流星", 1),
  P("edgm", "JUNGLE", "夏凌", 2),
  P("edgm", "MID", "花卷", 1),
  P("edgm", "FARM", "风箫", 1),
  P("edgm", "ROAM", "绝心", 0),

  // 武汉eStarPro
  P("estar", "BARON", "Fly", 3),
  P("estar", "JUNGLE", "小楼", 2),
  P("estar", "MID", "Ming", 4),
  P("estar", "FARM", "亮宇", 2),
  P("estar", "ROAM", "小A", 1),

  // 南通Hero久竞
  P("hero", "BARON", "坦然", 1),
  P("hero", "BARON", "晨沉", 0),
  P("hero", "JUNGLE", "落尘", 1),
  P("hero", "MID", "玖熙", 1),
  P("hero", "MID", "清弦", 2),
  P("hero", "FARM", "妖刀", 1),
  P("hero", "FARM", "Silver", 0),
  P("hero", "ROAM", "白清", 0),
  P("hero", "ROAM", "紫渊", 1),

  // 北京JDG
  P("jdg", "BARON", "光明", 3),
  P("jdg", "JUNGLE", "无双", 3),
  P("jdg", "MID", "清融", 2),
  P("jdg", "FARM", "小寒", 2),
  P("jdg", "ROAM", "无畏", 1),

  // 杭州KSG
  P("ksg", "BARON", "无言", 5),
  P("ksg", "JUNGLE", "句号", 2),
  P("ksg", "MID", "流浪", 2),
  P("ksg", "FARM", "小屿", 2),
  P("ksg", "ROAM", "晚星", 1),

  // 重庆狼队
  P("wolves", "BARON", "清清", 0),
  P("wolves", "BARON", "文涛", 0),
  P("wolves", "JUNGLE", "皖皖", 0),
  P("wolves", "JUNGLE", "小团", 0),
  P("wolves", "MID", "紫幻", 1),
  P("wolves", "FARM", "道崽", 0),
  P("wolves", "FARM", "小叶", 0),
  P("wolves", "ROAM", "信", -1),
  P("wolves", "ROAM", "心决", 0),

  // 杭州LGD·NBW
  P("lgdnbw", "BARON", "小落", 0),
  P("lgdnbw", "JUNGLE", "米苏", 0),
  P("lgdnbw", "MID", "九尾", 2),
  P("lgdnbw", "FARM", "星尘", 1),
  P("lgdnbw", "ROAM", "小崽", 0),

  // 上海RNG.M
  P("rngm", "BARON", "小团", 0),
  P("rngm", "BARON", "壶神", 0),
  P("rngm", "JUNGLE", "航航", 1),
  P("rngm", "MID", "雨空", 1),
  P("rngm", "FARM", "润润", 1),
  P("rngm", "FARM", "极光", 0),
  P("rngm", "ROAM", "久酷", 0),
  P("rngm", "ROAM", "涛", -1),

  // 济南RW侠
  P("rwx", "BARON", "归期", 1),
  P("rwx", "BARON", "牛牛", 0),
  P("rwx", "BARON", "剑豪", -1),
  P("rwx", "JUNGLE", "今屿", 1),
  P("rwx", "MID", "挽墨", 1),
  P("rwx", "FARM", "小俞", 1),
  P("rwx", "FARM", "佩恩", 0),
  P("rwx", "FARM", "铃鸢", -1),
  P("rwx", "ROAM", "梦溪", 0),

  // SYG (new Temporary Seat team, summer 2026)
  P("syg", "BARON", "幻想", 0),
  P("syg", "BARON", "星痕", -1),
  P("syg", "JUNGLE", "晋鱼", 0),
  P("syg", "MID", "开水", 1),
  P("syg", "MID", "小果汁", -1),
  P("syg", "FARM", "小怜", 0),
  P("syg", "ROAM", "三岁", -1),
  P("syg", "ROAM", "夏凡", -1),

  // 长沙滔搏 TES.A
  P("tes", "BARON", "无幻", 2),
  P("tes", "JUNGLE", "书源", 5),
  P("tes", "MID", "七", 2),
  P("tes", "MID", "景诗", 0),
  P("tes", "MID", "筱雨", -1),
  P("tes", "FARM", "蓝桉", 1),
  P("tes", "ROAM", "玖欣", 1),
  P("tes", "ROAM", "帆帆", -1),

  // 广州TTG
  P("ttg", "BARON", "涵", 1),
  P("ttg", "JUNGLE", "小胖", 0),
  P("ttg", "MID", "鹤辞", 1),
  P("ttg", "FARM", "小雪", 1),
  P("ttg", "ROAM", "涛", 0),

  // 北京WB (12-player summer roster)
  P("wb", "BARON", "梓墨", 3),
  P("wb", "BARON", "樱花", 2),
  P("wb", "JUNGLE", "暖阳", 2),
  P("wb", "JUNGLE", "安凉", 1),
  P("wb", "JUNGLE", "青剑", 0),
  P("wb", "JUNGLE", "秋月", 0),
  P("wb", "MID", "听悦", 3),
  P("wb", "MID", "果冻", 1),
  P("wb", "FARM", "昭珏", 2),
  P("wb", "FARM", "奕雨", 1),
  P("wb", "ROAM", "一笙", 2),
  P("wb", "ROAM", "阿豆", 0),

  // 西安WE
  P("we", "BARON", "小度", 1),
  P("we", "JUNGLE", "子意", 1),
  P("we", "MID", "明崽", 1),
  P("we", "FARM", "绝意", 1),
  P("we", "ROAM", "九幽", 0),

  // 深圳WST (new Temporary Seat team, roster not fully public at research time)
  P("wst", "BARON", "安澜", -1),
  P("wst", "BARON", "兰舟", -1),
  P("wst", "JUNGLE", "幸运", -1),
  P("wst", "JUNGLE", "澜崽", -1),
  P("wst", "JUNGLE", "百炼", -1),
  P("wst", "MID", "沉欢", -1),
  P("wst", "FARM", "萌元", -1),
  P("wst", "ROAM", "糯米", -1),
  P("wst", "ROAM", "楠枫", -2),
];

const STARTING_BUDGET = 2500; // 万 (10k CNY), flavor currency for the game
