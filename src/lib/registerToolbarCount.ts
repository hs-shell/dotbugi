import { logger } from '@/lib/logger';
import { BADGE_STORAGE_KEYS, storedBadge } from '@/lib/storedBadge';

const ALARM_NAME = 'toolbarCount';
/** LMS 를 열지 않아도 마감이 지나거나 임박해지므로 주기적으로 다시 센다 */
const ALARM_PERIOD_MINUTES = 30;
/** 이보다 오래된 데이터의 개수는 믿기 어려워 보이지 않는다 */
const MAX_DATA_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const SOON_COLOR = '#7b2f31';
const DEFAULT_COLOR = '#26211c';
const TEXT_COLOR = '#ffffff';

async function render() {
  const stored = await chrome.storage.local.get<Record<string, unknown>>(BADGE_STORAGE_KEYS);
  const now = new Date();
  const badge = storedBadge(stored, now);
  const stale = now.getTime() - Number(stored.lastRequestTime) > MAX_DATA_AGE_MS;
  const text = badge && badge.count > 0 && !stale ? String(badge.count) : '';
  await chrome.action.setBadgeBackgroundColor({ color: badge?.tone === 'soon' ? SOON_COLOR : DEFAULT_COLOR });
  await chrome.action.setBadgeTextColor({ color: TEXT_COLOR });
  await chrome.action.setBadgeText({ text });
}

async function ensureAlarm() {
  // 같은 이름으로 다시 만들면 주기가 처음부터라, service worker 가 뜰 때마다 만들면 영영 울리지 않을 수 있다
  if (!(await chrome.alarms.get(ALARM_NAME)))
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: ALARM_PERIOD_MINUTES });
}

/** (background) 남은 일 개수를 툴바 아이콘에 표시한다. 세는 규칙은 storedBadge 를 따른다 */
export function registerToolbarCount(): void {
  // 갱신 한 번에 저장 키가 여러 개 바뀐다. 겹치면 옛 값을 읽은 갱신이 나중에 끝날 수 있어 차례로 돌린다
  let queue = Promise.resolve();
  const update = () => {
    queue = queue.then(render).catch((e: unknown) => logger.general.warn('툴바 개수 갱신 실패:', e));
  };

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && BADGE_STORAGE_KEYS.some((key) => key in changes)) update();
  });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) update();
  });
  // 브라우저를 켰을 때도 service worker 가 깨어나 맞추도록 등록한다 (설치·업데이트는 onInstalled 로 깨어난다)
  chrome.runtime.onStartup.addListener(update);
  update();
  ensureAlarm().catch((e: unknown) => logger.general.warn('알람 등록 실패:', e));
}
