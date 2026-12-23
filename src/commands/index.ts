import { announce } from "./announce";
import { kick } from "./moderation/kick";
import { ban } from "./moderation/ban";
import { mute } from "./moderation/mute";
import { clear } from "./moderation/clear";
import { warn } from "./moderation/warn";
import { trivia } from "./games/trivia";
import { triviarace } from "./games/triviarace";
import { eightball } from "./games/eightball";
import { balance } from "./gambling/balance";
import { daily } from "./gambling/daily";
import { leaderboard } from "./gambling/leaderboard";
import { roulette } from "./gambling/roulette";
import { poker } from "./gambling/poker";
import { pokerRules } from "./gambling/poker-rules";
import { slots } from "./gambling/slots";
import { coinflip } from "./gambling/coinflip";
import { scratchoff } from "./gambling/scratchoff";
import { gift } from "./gambling/gift";
import { job } from "./gambling/job";
import { mine } from "./mining/mining";
import { mineShop } from "./mining/mine-shop";
import { giveaway } from "./giveaway";
import { lockdown } from "./security/lockdown";
import { securitySetup } from "./security/security-setup";
import { appCreate } from "./applications/app-create";
import { appList } from "./applications/app-list";
import { appDelete } from "./applications/app-delete";
import { appPost } from "./applications/app-post";
import { viewaccepted } from "./applications/viewaccepted";
import { sendVerify } from "./applications/send-verify";
import { dieInAPit } from "./dieinapit";
import { help } from "./help";
import { helpadmin } from "./helpadmin";

export const commands = [
  announce,
  kick,
  ban,
  mute,
  clear,
  warn,
  trivia,
  triviarace,
  eightball,
  balance,
  daily,
  leaderboard,
  roulette,
  poker,
  pokerRules,
  slots,
  coinflip,
  scratchoff,
  gift,
  job,
  mine,
  mineShop,
  giveaway,
  lockdown,
  securitySetup,
  appCreate,
  appList,
  appDelete,
  appPost,
  viewaccepted,
  sendVerify,
  dieInAPit,
  help,
  helpadmin,
];
