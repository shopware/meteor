---
title: Announcement
description: A full-width message at the top of an application, such as planned downtime or an upcoming event.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="announcement-basic-example" fullWidth}
::

## Usage

**Announcement** is a full-width message at the top of an application, for news that concerns everyone who uses it, such as planned downtime or an upcoming event. Place it in the `announcement` slot of [**App**](/components/app), above the header, as shown in the [App example](/components/app#announcement). Messages about a single page belong in a [**Banner**](/components/banner) in that page.

```ts
import { MtAnnouncement } from "@shopware-ag/meteor-component-library";
```

## Examples

### Variants

Pick the variant by how urgent the message is. Each variant tints the background, keeps the regular text color and draws a light line in its color along the bottom edge.

::component-example{name="announcement-variants-example" fullWidth}
::

### Links

Links in the message take its text color and wrap with the text, so they stay readable on every variant.

::component-example{name="announcement-links-example" fullWidth}
::

### Closable

With `closable`, the announcement shows a close button and emits `close` when it is clicked. It doesn't hide itself: remove it.

::component-example{name="announcement-closable-example" fullWidth}
::

### Keep it closed

Remember which announcement was closed, so it stays closed after a reload while a new announcement still shows. Keep it in the browser, as below, or with the user's account on your server, so it stays closed on every device.

```vue [App.vue]
<script setup lang="ts">
import { ref } from "vue";
import { RouterView } from "vue-router";
import { MtAnnouncement, MtApp } from "@shopware-ag/meteor-component-library";

// Give each new announcement a new id, so closing one doesn't hide the next.
const announcementId = "maintenance-2026-11-16";
const storageKey = "closed-announcement";
const isClosed = ref(localStorage.getItem(storageKey) === announcementId);

function close() {
  localStorage.setItem(storageKey, announcementId);
  isClosed.value = true;
}
</script>

<template>
  <mt-app>
    <template #announcement>
      <mt-announcement
        v-if="!isClosed"
        variant="attention"
        icon="tools"
        closable
        @close="close"
      >
        Planned maintenance on Sunday, November 16, from 2:00 to 4:00 AM CET.
      </mt-announcement>
    </template>

    <RouterView />
  </mt-app>
</template>
```

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Keep the message to one or two sentences.
- Say in the text what the message is about, so its meaning doesn't depend on the color.
- Pick the variant by urgency: `critical` for an ongoing outage, `attention` for planned downtime, `info` or `neutral` for news and events, and `positive` for good news, such as a fixed outage.
- Show one announcement at a time.
- Make an announcement closable when people can work without it, and keep it closed once they close it.

#dont

- Do not use **Announcement** for messages about a single page or form. Use a [**Banner**](/components/banner) in that page.
- Do not use it for short feedback on an action. Use a [**Snackbar**](/components/snackbar).
- Do not stack several announcements.
- Do not make an announcement about an ongoing outage closable while the outage lasts.

::

## Behavior

- **Announcement** fills the width of its container.
- Long text wraps onto more lines and is never cut off. Long words and links break instead of making the page wider.
- On wide screens, the text is centered. Below 640px of viewport width, it is aligned to the start, so wrapped lines are easier to read.
- The icon is part of the first line and stays there when the text wraps.
- The icon takes the color of the variant.
- The icon always shows in the solid style. Pass the name without a style, such as `tools`. A name with a style, such as `regular-tools`, still works and shows as `solid-tools`.
- Links take the text color and keep their underline.
- With `closable`, a close button sits at the end of the first line, and the text stays centered on the whole width. The announcement doesn't hide itself when it is closed.

## Accessibility

- **Announcement** has no role and no live region. Screen readers read it in the order of the page, before the header when it sits in the `announcement` slot of [**App**](/components/app).
- The icon is decorative and hidden from screen readers, so the text has to carry the whole message.
- The close button is named "Close announcement" ("Ankündigung schließen" in German).
- The announcement doesn't move the focus when it goes away. When the `announcement` slot of [**App**](/components/app) empties while it holds the focus, the shell hands the focus to the header, or to the content when no header shows. Anywhere else, the next Tab continues from where the announcement was.

## Related components

- [**Banner**](/components/banner): for messages about a single page, in its content.
- [**App**](/components/app): for the shell whose `announcement` slot holds the announcement.
- [**Snackbar**](/components/snackbar): for short feedback after an action.
