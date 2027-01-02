---
title: 詳しい使い方
---

<div class="guide-row">

## 科目を選ぶ

<div class="guide-body">

LMSのメイン画面で科目の横にあるチェックを使い、ダッシュボードに表示する科目を選びます。課外科目は最初はオフです。

<CoursePickerDrawing />

</div>
</div>

<div class="guide-row">

## 検索とフィルター

<div class="guide-body">

上部の検索で科目名やタイトルを探し、フィルターで科目・締切・状態を選びます。

<DashboardDrawing view="filter" label="科目と締切で絞り込んだタスク一覧" />

</div>
</div>

<div class="guide-row">

## 期限なしの講義

<div class="guide-body">

視聴期間のない講義は、最初は表示されません。表示するとプレーヤーにも出ます。

<div class="guide-steps">
<div>

リストの一番下の **表示** を押します。

<DashboardDrawing view="undated" label="リストの一番下にある期限なしの講義の表示ボタン" />

</div>
<div>

または、フィルターの **表示** でオンにします。

<DashboardDrawing view="undatedFilter" label="フィルターで期限なしの講義をオンにした画面" />

</div>
</div>

</div>
</div>

<div class="guide-row">

## 講義のダウンロード

<div class="guide-body">

講義をMP4ファイルで保存します。暗号化された動画は保存できません。

- ダッシュボードで週の講義を **右クリック** して「すべてダウンロード」を押します。フォルダーを一度選ぶと、順番に保存します。
- 週の講義を開いて動画を右クリックすると、1本だけ保存します。
- 講義ページでは、状況タグの横のダウンロードタグを押します。
- 講義ページの週タイトルの右端にある「N件すべてダウンロード」ボタンを押すと、その週の講義と資料を1つのフォルダーに保存します。講義と資料が合わせて2件以上ある週にだけ表示されます。
- ダウンロードが終わるまでLMSのページを閉じないでください。

<DashboardDrawing view="download" label="週の講義を右クリックして開いた「すべてダウンロード」メニュー" />

</div>
</div>

<div class="guide-row">

## 資料のダウンロード

<div class="guide-body">

講義ページの科目名の横のボタンを押すと、科目の資料をまとめて保存します。フォルダーを一度選ぶと、順番に保存します。

- 閲覧のみのファイル、外部リンク、フォルダー内のファイルは保存しません。
- ダウンロード中にもう一度ボタンを押すとキャンセルします。

</div>
</div>

<div class="guide-row">

## タスクの非表示

<div class="guide-body">

タスクを **右クリック** して「このタスクを非表示」を押します。非表示にしたタスクは設定の **非表示のタスク** から再表示できます。

<DashboardDrawing view="hide" label="タスクを右クリックして開いた非表示メニュー" />

</div>
</div>

<div class="guide-row">

## サイドパネル

<div class="guide-body">

ダッシュボードをブラウザの右側に開いておけます。ページを移動しても閉じません。

1. 設定の **ダッシュボードの位置** で **サイドパネル** を選びます。
2. LMS画面の右側の取っ手か、ツールバーのDotboogiアイコンで開閉します。

<SidePanelDrawing />

</div>
</div>

<div class="guide-row">

## 科目のお知らせ

<div class="guide-body">

直近7日間の科目のお知らせが、タスク一覧の上に1行で表示されます。押すと開き、お知らせを押すとLMSの該当ページに移動します。

表示しない場合は、設定の **お知らせを表示** をオフにします。

</div>
</div>

<div class="guide-row">

## LMSのポップアップを非表示にする

<div class="guide-body">

設定の **LMSのポップアップを非表示** をオンにすると、LMSトップページのお知らせポップアップが表示されなくなります。重要なお知らせを見逃す可能性があります。

</div>
</div>

<div class="guide-row">

## 出席の表示

<div class="guide-body">

LMSトップページの **出席を表示** を押すと、欠席のある科目の横に欠席回数が表示されます。もう一度押すかページを移動すると隠れます。

</div>
</div>

<div class="guide-row">

## 講義ページのタグ

<div class="guide-body">

講義ページでは、活動名の横に状況が表示されます。

| タグ                                                                                         | 意味                   |
| -------------------------------------------------------------------------------------------- | ---------------------- |
| <StatusTag kind="done">出席</StatusTag> <StatusTag kind="done">提出完了</StatusTag>          | 視聴・提出・受験が完了 |
| <StatusTag kind="open">視聴中 40% · 残り6日</StatusTag>                                      | 途中まで視聴した講義   |
| <StatusTag kind="open">未提出 · 残り6日</StatusTag>                                          | 締切まで1日以上        |
| <StatusTag kind="urgent">未提出 · 残り22時間</StatusTag>                                     | 24時間以内に締切       |
| <StatusTag kind="closed">欠席</StatusTag> <StatusTag kind="closed">未提出 · 締切</StatusTag> | 期限切れ               |
| <StatusTag kind="hidden">非表示</StatusTag>                                                  | 非表示にしたタスク     |

</div>
</div>

<div class="guide-row">

## 続けて再生

<div class="guide-body">

- 出席済みの講義はスキップします。
- 途中まで視聴した講義は、止めた位置から再生します。
- 講義一覧でドラッグして順番を変えます。再生されない講義が出るときはお知らせします。
- プレーヤーの右端か下端をドラッグしてサイズを変えます。
- ミュートで始まります。スピーカーボタンか音量バーで音を出します。
- ミュート中は、ブラウザーのタブ全体の音が消えます。
- 再生中は、すべての講義が終わる時刻が表示されます。
- 再生中にページを離れようとすると、先に確認します。

</div>
</div>

<div class="guide-row">

## 更新

<div class="guide-body">

1時間ごとに自動で更新します。すぐに更新するには、ダッシュボード上部の更新を押します。

<RefreshDrawing />

- 更新中は読み込んだ科目の数が表示され、キャンセルできます。
- 自動更新をキャンセルすると、1時間後にもう一度更新します。
- 設定の **自動更新** で、今日だけ停止するかオフにします。

</div>
</div>

<div class="guide-row">

## お問い合わせ

<div class="guide-body">

[KakaoTalkオープンチャット](https://open.kakao.com/o/sZBnxllh) または [メール](mailto:hsu.dotbugi@gmail.com) でお問い合わせください。設定の **お問い合わせ** からも開けます。

<ContactDrawing />

</div>
</div>
