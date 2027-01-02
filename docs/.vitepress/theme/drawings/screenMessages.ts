import type { SiteLang } from '../paths';

export type CourseKey = 'database' | 'structures' | 'os' | 'network';
export type TaskKey =
  'erd' | 'week7' | 'binaryTree' | 'processQuiz' | 'scheduling' | 'socket' | 'memory' | 'references';
export type VideoKey = 'heap' | 'tcp' | 'udp';

/** 그림 속 확장 화면의 글자. 확장의 src/i18n/locales 문구와 같게 유지한다 */
export interface ScreenMessages {
  list: string;
  week: string;
  tabs: { all: string; vod: string; assign: string; quiz: string };
  kinds: { vod: string; assign: string; quiz: string };
  days: { today: string; tomorrow: string; dayAfter: string; inSixDays: string; later: string; undated: string };
  noTime: string;
  left: { erd: string; week7: string; binaryTree: string };
  done: { title: string; three: string; one: string; expand: string };
  filter: { course: string; due: string; status: string; dated: string; undated: string; todo: string; done: string };
  undated: { group: string; count: string; show: string };
  hideTask: string;
  downloadAll: string;
  courses: Record<CourseKey, string>;
  tasks: Record<TaskKey, string>;
  player: {
    video: string;
    list: string;
    stop: string;
    mute: string;
    listen: string;
    end: string;
    totalLeft: string;
    totalEnd: string;
    videos: Record<VideoKey, string>;
  };
}

export const screenMessages: Record<SiteLang, ScreenMessages> = {
  'ko-KR': {
    list: '목록',
    week: '주간',
    tabs: { all: '전체', vod: '강의', assign: '과제', quiz: '퀴즈' },
    kinds: { vod: '강의', assign: '과제', quiz: '퀴즈' },
    days: {
      today: '오늘',
      tomorrow: '내일',
      dayAfter: '모레',
      inSixDays: '6일 뒤',
      later: '7일 이후',
      undated: '기한 없음',
    },
    noTime: '없음',
    left: { erd: '2시간 30분 남음', week7: '4시간 29분 남음', binaryTree: '22시간 30분 남음' },
    done: { title: '완료', three: '3개', one: '1개', expand: '펼치기' },
    filter: {
      course: '과목',
      due: '마감',
      status: '상태',
      dated: '기한 있음',
      undated: '기한 없음',
      todo: '미완료',
      done: '완료',
    },
    undated: { group: '표시', count: '기한 없는 강의 2개', show: '보기' },
    hideTask: '이 태스크 숨기기',
    downloadAll: '전체 다운로드',
    courses: { database: '데이터베이스', structures: '자료구조', os: '운영체제', network: '컴퓨터네트워크' },
    tasks: {
      erd: 'ERD 설계 과제',
      week7: '7주차 강의',
      binaryTree: '이진 트리 구현 과제',
      processQuiz: '3장 프로세스 퀴즈',
      scheduling: '프로세스 스케줄링 시뮬레이션',
      socket: '소켓 프로그래밍 실습',
      memory: '메모리 관리 보고서',
      references: '참고 문헌 정리',
    },
    player: {
      video: '강의 영상 재생 중',
      list: '강의 목록',
      stop: '수강 종료',
      mute: '음소거',
      listen: '소리 듣기',
      end: '20:04 완료',
      totalLeft: '전체 2시간 4분 남음',
      totalEnd: '21:34 완료',
      videos: { heap: '힙과 우선순위 큐', tcp: 'TCP/IP 프로토콜', udp: 'UDP와 소켓 프로그래밍' },
    },
  },
  'en-US': {
    list: 'List',
    week: 'Week',
    tabs: { all: 'All', vod: 'Videos', assign: 'Assignments', quiz: 'Quizzes' },
    kinds: { vod: 'Video', assign: 'Assignment', quiz: 'Quiz' },
    days: {
      today: 'Today',
      tomorrow: 'Tomorrow',
      dayAfter: 'In 2 days',
      inSixDays: 'In 6 days',
      later: 'In 7+ days',
      undated: 'No due date',
    },
    noTime: 'None',
    left: { erd: '2h 30m left', week7: '4h 29m left', binaryTree: '22h 30m left' },
    done: { title: 'Done', three: '3 items', one: '1 item', expand: 'Show' },
    filter: {
      course: 'Course',
      due: 'Due',
      status: 'Status',
      dated: 'Has due date',
      undated: 'No due date',
      todo: 'To do',
      done: 'Done',
    },
    undated: { group: 'Show', count: 'Videos with no due date: 2', show: 'Show' },
    hideTask: 'Hide this task',
    downloadAll: 'Download all',
    courses: { database: 'Database', structures: 'Data Structures', os: 'Operating Systems', network: 'Networks' },
    tasks: {
      erd: 'ERD design',
      week7: 'Week 7 lecture',
      binaryTree: 'Binary tree in C',
      processQuiz: 'Chapter 3: Processes',
      scheduling: 'Scheduling simulation',
      socket: 'Socket programming lab',
      memory: 'Memory management report',
      references: 'Reference list',
    },
    player: {
      video: 'Lecture video playing',
      list: 'Lecture List',
      stop: 'Stop',
      mute: 'Mute',
      listen: 'Listen',
      end: 'Done at 20:04',
      totalLeft: '2 h 4 min left in total',
      totalEnd: 'Done at 21:34',
      videos: { heap: 'Heaps and priority queues', tcp: 'The TCP/IP protocol', udp: 'UDP and sockets' },
    },
  },
  'ja-JP': {
    list: 'リスト',
    week: '週間',
    tabs: { all: 'すべて', vod: '講義', assign: '課題', quiz: 'クイズ' },
    kinds: { vod: '講義', assign: '課題', quiz: 'クイズ' },
    days: {
      today: '今日',
      tomorrow: '明日',
      dayAfter: '明後日',
      inSixDays: '6日後',
      later: '7日以降',
      undated: '期限なし',
    },
    noTime: 'なし',
    left: { erd: '2時間30分 残り', week7: '4時間29分 残り', binaryTree: '22時間30分 残り' },
    done: { title: '完了', three: '3件', one: '1件', expand: '開く' },
    filter: {
      course: '科目',
      due: '締切',
      status: '状態',
      dated: '期限あり',
      undated: '期限なし',
      todo: '未完了',
      done: '完了',
    },
    undated: { group: '表示', count: '期限なしの講義2件', show: '表示' },
    hideTask: 'このタスクを非表示',
    downloadAll: 'すべてダウンロード',
    courses: {
      database: 'データベース',
      structures: 'データ構造',
      os: 'オペレーティングシステム',
      network: 'ネットワーク',
    },
    tasks: {
      erd: 'ERD設計の課題',
      week7: '第7週の講義',
      binaryTree: '二分木の実装課題',
      processQuiz: '第3章 プロセスのクイズ',
      scheduling: 'スケジューリングの課題',
      socket: 'ソケット通信の実習',
      memory: 'メモリ管理レポート',
      references: '参考文献の整理',
    },
    player: {
      video: '講義動画を再生中',
      list: '講義リスト',
      stop: '受講終了',
      mute: 'ミュート',
      listen: '音を聞く',
      end: '20:04 完了',
      totalLeft: '全体で残り2時間4分',
      totalEnd: '21:34 完了',
      videos: { heap: 'ヒープと優先度付きキュー', tcp: 'TCP/IPプロトコル', udp: 'UDPとソケット通信' },
    },
  },
  'zh-CN': {
    list: '列表',
    week: '周视图',
    tabs: { all: '全部', vod: '课程', assign: '作业', quiz: '测验' },
    kinds: { vod: '课程', assign: '作业', quiz: '测验' },
    days: {
      today: '今天',
      tomorrow: '明天',
      dayAfter: '后天',
      inSixDays: '6天后',
      later: '7天以后',
      undated: '无期限',
    },
    noTime: '无',
    left: { erd: '剩余2小时30分钟', week7: '剩余4小时29分钟', binaryTree: '剩余22小时30分钟' },
    done: { title: '完成', three: '3个', one: '1个', expand: '展开' },
    filter: {
      course: '课程',
      due: '截止',
      status: '状态',
      dated: '有期限',
      undated: '无期限',
      todo: '未完成',
      done: '已完成',
    },
    undated: { group: '显示', count: '无期限课程 2个', show: '显示' },
    hideTask: '隐藏此任务',
    downloadAll: '全部下载',
    courses: { database: '数据库', structures: '数据结构', os: '操作系统', network: '计算机网络' },
    tasks: {
      erd: 'ERD 设计作业',
      week7: '第7周课程',
      binaryTree: '二叉树实现作业',
      processQuiz: '第3章 进程测验',
      scheduling: '进程调度模拟',
      socket: '套接字编程实验',
      memory: '内存管理报告',
      references: '参考文献整理',
    },
    player: {
      video: '正在播放课程视频',
      list: '课程列表',
      stop: '停止学习',
      mute: '静音',
      listen: '收听',
      end: '20:04完成',
      totalLeft: '总计剩余2小时4分钟',
      totalEnd: '21:34完成',
      videos: { heap: '堆与优先队列', tcp: 'TCP/IP 协议', udp: 'UDP 与套接字编程' },
    },
  },
};
