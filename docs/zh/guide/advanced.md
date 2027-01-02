---
title: 详细用法
---

<div class="guide-row">

## 选择课程

<div class="guide-body">

用 LMS 主页面上课程旁的勾选框，选择要在仪表盘中显示的课程。课外课程默认关闭。

<CoursePickerDrawing />

</div>
</div>

<div class="guide-row">

## 搜索和筛选

<div class="guide-body">

用上方的搜索查找课程名或标题，在筛选中选择课程、截止时间和状态。

<DashboardDrawing view="filter" label="按课程和截止时间筛选的任务列表" />

</div>
</div>

<div class="guide-row">

## 无期限课程

<div class="guide-body">

没有观看期限的课程默认隐藏。显示后也会出现在播放器中。

<div class="guide-steps">
<div>

点击列表最下方的 **显示**。

<DashboardDrawing view="undated" label="列表最下方无期限课程的显示按钮" />

</div>
<div>

或在筛选的 **显示** 中开启。

<DashboardDrawing view="undatedFilter" label="在筛选中开启无期限课程的页面" />

</div>
</div>

</div>
</div>

<div class="guide-row">

## 下载课程

<div class="guide-body">

将课程保存为 MP4 文件。加密的视频无法保存。

- 在仪表盘中 **右键点击** 每周课程并选择“全部下载”。选择一次文件夹后，会依次保存。
- 展开每周课程并右键点击视频，可只保存一个。
- 在课程页面，点击状态标签旁的下载标签。
- 点击课程页面中周标题右端的全部下载按钮，可将该周的课程和资料保存到同一个文件夹。仅在课程和资料合计 2 个以上的周显示。
- 下载完成前请不要关闭 LMS 页面。

<DashboardDrawing view="download" label="右键点击每周课程打开的“全部下载”菜单" />

</div>
</div>

<div class="guide-row">

## 下载资料

<div class="guide-body">

点击课程页面中课程名称旁的按钮，可一次保存该课程的全部资料。选择一次文件夹后，会依次保存。

- 仅可查看的文件、外部链接和文件夹内的文件不会保存。
- 下载过程中再次点击按钮即可取消。

</div>
</div>

<div class="guide-row">

## 隐藏任务

<div class="guide-body">

**右键点击** 任务并选择“隐藏此任务”。已隐藏的任务可在设置的 **已隐藏的任务** 中重新显示。

<DashboardDrawing view="hide" label="右键点击任务打开的隐藏菜单" />

</div>
</div>

<div class="guide-row">

## 侧边栏

<div class="guide-body">

将仪表盘固定在浏览器右侧，切换页面时也不会关闭。

1. 在设置的 **仪表盘位置** 中选择 **侧边栏**。
2. 用 LMS 页面右侧的拉手或工具栏的 Dotboogi 图标打开和关闭。

<SidePanelDrawing />

</div>
</div>

<div class="guide-row">

## 课程公告

<div class="guide-body">

最近 7 天的课程公告会在任务列表上方显示为一行。点击即可展开，再点击公告可前往 LMS 中的对应页面。

如不需要显示，可在设置中关闭 **显示公告**。

</div>
</div>

<div class="guide-row">

## 隐藏 LMS 弹窗

<div class="guide-body">

在设置中开启 **隐藏 LMS 弹窗** 后，LMS 首页的通知弹窗将不再显示。可能会错过重要通知。

</div>
</div>

<div class="guide-row">

## 查看出勤

<div class="guide-body">

点击 LMS 首页的 **查看出勤**，有缺勤的课程旁会显示缺勤次数。再次点击或离开页面后会隐藏。

</div>
</div>

<div class="guide-row">

## 课程页面的标签

<div class="guide-body">

在课程页面的活动名称旁会显示状态。

| 标签                                                                                           | 含义                   |
| ---------------------------------------------------------------------------------------------- | ---------------------- |
| <StatusTag kind="done">出勤</StatusTag> <StatusTag kind="done">已提交</StatusTag>              | 已观看、已提交或已作答 |
| <StatusTag kind="open">观看中 40% · 还剩 6 天</StatusTag>                                      | 看了一部分的课程       |
| <StatusTag kind="open">未提交 · 还剩 6 天</StatusTag>                                          | 距截止超过一天         |
| <StatusTag kind="urgent">未提交 · 还剩 22 小时</StatusTag>                                     | 24 小时内截止          |
| <StatusTag kind="closed">缺勤</StatusTag> <StatusTag kind="closed">未提交 · 已截止</StatusTag> | 期限已过               |
| <StatusTag kind="hidden">已隐藏</StatusTag>                                                    | 已隐藏的任务           |

</div>
</div>

<div class="guide-row">

## 连续播放

<div class="guide-body">

- 已出勤的课程会跳过。
- 看了一部分的课程从停下的位置继续播放。
- 在课程列表中拖动即可调整顺序。如有课程会被跳过，会显示提示。
- 拖动播放器窗口的右侧或下侧边缘可调整大小。
- 播放时默认静音。用扬声器按钮或音量条打开声音。
- 静音会关闭整个浏览器标签页的声音。
- 播放期间会显示全部课程结束的时间。
- 播放期间要离开页面时会先询问。

</div>
</div>

<div class="guide-row">

## 刷新

<div class="guide-body">

每 1 小时自动刷新一次。如需立即刷新，请点击仪表盘上方的刷新。

<RefreshDrawing />

- 刷新时会显示已读取的课程数，并且可以取消。
- 取消自动刷新后，1 小时后会再次刷新。
- 在设置的 **自动刷新** 中，可以仅今天暂停或关闭。

</div>
</div>

<div class="guide-row">

## 联系方式

<div class="guide-body">

可通过 [KakaoTalk 开放聊天](https://open.kakao.com/o/sZBnxllh) 或 [邮箱](mailto:hsu.dotbugi@gmail.com) 联系我们。也可以在设置的 **联系我们** 中打开。

<ContactDrawing />

</div>
</div>
