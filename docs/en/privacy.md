---
title: Privacy Policy
effective: 2027/01/02
---

<div class="guide-row">

## 1. Introduction

<div class="guide-body">

The Hansung University LMS Consolidation Extension is designed to aggregate lectures, assignments, quizzes, and course notices from the Hansung University LMS into a single view, enabling users to easily check their attendance and submission statuses. This Privacy Policy explains what information is collected, how it is used, and how it is stored.

</div>
</div>

<div class="guide-row">

## 2. Information Collection

<div class="guide-body">

### Website Content

This extension collects web content from the Hansung University LMS, including information about lectures, assignments, quizzes, and course notices, as well as attendance and submission statuses.

### Specific Data

In particular, the extension gathers:

- **Lecture Information:** Course names, instructor names, video titles, weeks, viewing periods, and video lengths.
- **Assignment Information:** Assignment titles and due dates. Descriptions and submitted files are not collected.
- **Quiz Information:** Quiz titles and due dates. Questions and answers are not collected.
- **Course Notice Information:** Titles, dates, and links of course notices. The text of a notice is not collected.
- **Attendance and Submission Status:** User attendance and watched time for lectures, and submission statuses for assignments/quizzes.
- **Activity Logs:** Recent activity records used to find errors. They are stored only in your browser and become a file only when you download them in the settings. Names of courses, assignments, and so on are replaced with aliases in that file.
- **Google Calendar Integration Credentials:** Authentication tokens and credentials required to synchronize with Google Calendar.
- **LMS Login Session (Authentication Information):** The Hansung University LMS session cookie (`MoodleSession`), read when a dotbugi-mcp connection is requested, kept briefly inside the extension only, and handed to the same PC only if the user approves the connection.

</div>
</div>

<div class="guide-row">

## 3. Data Storage and Security

<div class="guide-body">

### Local Storage

All collected data—including Google Calendar integration credentials—is stored solely on your browser or local storage. No data is transmitted to the developer's servers or third parties. The only exceptions are these two actions, which you start yourself:

- **Google Calendar sync:** Course names, lecture week titles, assignment and quiz titles, and their due times are added to your Google Calendar as events.
- **dotbugi-mcp connection:** The LMS login session is handed to the same PC, as described below.

### No Personal/Sensitive Data

Beyond the necessary LMS web content and the credentials needed for Google Calendar integration, no additional personal or sensitive data is collected.

### Regarding Storage/Deletion of Google User Data

Only when you ask to sync the calendar or delete events, this extension accesses your Google Calendar via Google OAuth2. It retrieves events to check for duplicates and to find the events Dotboogi added. **No Google Calendar event information is stored or shared**; data is loaded temporarily for these checks and then discarded immediately. You can delete all events added by Dotboogi at once in the settings.

### dotbugi-mcp Connection (Local Hand-off Only)

Only when the user runs `dotbugi-mcp login` on their own PC and clicks **Connect** in the confirmation window opened by the extension, the LMS login session is sent once to **dotbugi-mcp waiting on `127.0.0.1` (localhost) on the same PC**.

- The session is never sent to external servers or third parties, and is not sent anywhere other than the local address (`127.0.0.1`).
- A pending request is kept briefly in the browser's session storage and is deleted as soon as the confirmation window opens.
- The confirmation window shows the same confirmation code as the terminal, and users are told to approve only when they match. `127.0.0.1` refers to the user's own PC.

</div>
</div>

<div class="guide-row">

## 4. Use of Collected Data

<div class="guide-body">

The collected data is used exclusively to:

- Aggregate and display lecture, assignment, quiz, and course notice information from the Hansung University LMS in a unified interface
- Provide convenient access to attendance and submission statuses for the user
- (If desired by the user) Synchronize lecture, assignment, and quiz schedules with Google Calendar

The data is not used for tracking, analytics, or any other external purposes. Google Calendar integration credentials are used only within your local environment for synchronization purposes.

</div>
</div>

<div class="guide-row">

## 5. User Consent

<div class="guide-body">

By installing and using the Hansung University LMS Consolidation Extension, you consent to the collection and local storage of the LMS web content and Google Calendar integration credentials as described in this Privacy Policy. No data will be shared without your explicit consent.

</div>
</div>

<div class="guide-row">

## 6. Changes to This Policy

<div class="guide-body">

This Privacy Policy may be updated from time to time. Any significant changes will be communicated through appropriate channels. We encourage you to review this policy periodically for any modifications.

</div>
</div>

<div class="guide-row">

## 7. Contact Information

<div class="guide-body">

For questions or concerns regarding this Privacy Policy, please contact us at:
**Email:** 6ukeem@gmail.com

</div>
</div>
