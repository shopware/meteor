---
title: Panel
description: The settings of a panel of the app shell or of a page, with its label, the icon of its trigger, whether it is open, its width and resizing.
---

::warning
**Experimental:** This component is in a testing phase, and its API and behavior are not stable yet. Props, events, slots, visual behavior, or accessibility details may change without notice, and the component may be removed at any time.
::

::component-example{name="page-panels-example" fullWidth inset}
::

## Usage

**Panel** sets up one of the panels next to the content: the navigation and the sidebar of [**App**](/components/app), and the start and end panels of [**Page**](/components/page). Put it directly into the panel slot, with the panel's content inside. It names the panel's drawer and trigger, sets its width and whether it is open, and makes it resizable or closable.

```ts
import { MtPanel } from "@shopware-ag/meteor-component-library";
```

## Examples

### Panels of the app

The `navigation` and `sidebar` slots of [**App**](/components/app) each hold one panel.

```vue
<script setup lang="ts">
import { RouterView } from "vue-router";
import { MtApp, MtPanel } from "@shopware-ag/meteor-component-library";
import AppAssistant from "./AppAssistant.vue";
import AppNavigation from "./AppNavigation.vue";
</script>

<template>
  <mt-app>
    <template #navigation>
      <mt-panel closable>
        <AppNavigation />
      </mt-panel>
    </template>

    <RouterView />

    <template #sidebar>
      <mt-panel
        label="Assistant"
        icon="regular-sparkles"
        closable
        resizable
        :max-width="640"
      >
        <AppAssistant />
      </mt-panel>
    </template>
  </mt-app>
</template>
```

### Panels of a page

The `panel-start` and `panel-end` slots of [**Page**](/components/page) work the same way.

```vue
<script setup lang="ts">
import { MtPage, MtPanel } from "@shopware-ag/meteor-component-library";
import ProductDetails from "./ProductDetails.vue";
import ProductFilters from "./ProductFilters.vue";
import ProductList from "./ProductList.vue";
</script>

<template>
  <mt-page :breadcrumbs="breadcrumbs">
    <template #panel-start>
      <mt-panel label="Filters" resizable>
        <ProductFilters />
      </mt-panel>
    </template>

    <ProductList />

    <template #panel-end>
      <mt-panel label="Details" closable>
        <ProductDetails />
      </mt-panel>
    </template>
  </mt-page>
</template>
```

### Start closed

`open` sets whether a panel starts open next to the content.

```vue
<script setup lang="ts">
import { MtPage, MtPanel } from "@shopware-ag/meteor-component-library";
import WorkflowCanvas from "./WorkflowCanvas.vue";
import WorkflowSettings from "./WorkflowSettings.vue";
</script>

<template>
  <mt-page :breadcrumbs="breadcrumbs">
    <WorkflowCanvas />

    <template #panel-end>
      <mt-panel label="Settings" icon="regular-cog" closable :open="false">
        <WorkflowSettings />
      </mt-panel>
    </template>
  </mt-page>
</template>
```

### Open and close from the app

With `v-model:open`, the app keeps whether the panel is open, and opens or closes it by changing the value.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { RouterView } from "vue-router";
import { MtApp, MtPanel } from "@shopware-ag/meteor-component-library";
import AppAssistant from "./AppAssistant.vue";

const isAssistantOpen = ref(false);
</script>

<template>
  <mt-app>
    <RouterView />

    <template #sidebar>
      <mt-panel label="Assistant" closable v-model:open="isAssistantOpen">
        <AppAssistant />
      </mt-panel>
    </template>
  </mt-app>
</template>
```

### Remember the state

The panel doesn't remember whether it is open or how wide it is. To remember both, bind `v-model:open` and `v-model:width` and store the values in the app, for example in the settings of the user. `default-width` is the width the panel has until a width is stored.

```vue
<script setup lang="ts">
import { RouterView } from "vue-router";
import { MtApp, MtPanel } from "@shopware-ag/meteor-component-library";
import AppAssistant from "./AppAssistant.vue";
import { useUserSettings } from "./useUserSettings";

// The settings of the user, which the app loads and saves.
const settings = useUserSettings();
</script>

<template>
  <mt-app>
    <RouterView />

    <template #sidebar>
      <mt-panel
        label="Assistant"
        closable
        resizable
        :default-width="400"
        v-model:open="settings.assistantOpen"
        v-model:width="settings.assistantWidth"
      >
        <AppAssistant />
      </mt-panel>
    </template>
  </mt-app>
</template>
```

## API reference

:component-api

## Best practices

::do-dont{vertical}
#do

- Put **Panel** directly into the slot, so the shell and the page know its label, icon, closable setting and whether it starts open before anything inside renders.
- Make a panel that starts closed `closable`, so its trigger can open it, unless the app opens it with `v-model:open`.
- Give the panel a `label` that names its content, and use the same name for the `<aside>` of the content.
- Keep the default width and limits, and only set `default-width`, `min-width` and `max-width` when the content needs other ones.

#dont

- Do not use **Panel** outside of the panel slots of **App** and **Page**.
- Do not give the content inside a panel its own fixed width when the panel is resizable; let the content fill the panel.

::

## Behavior

- By default, every panel is 320px wide, at least 240px and at most 480px. Next to the content, a panel never takes more than half of the layout: of the page in **Page**, of the viewport in **App**.
- `closable` shows the panel's trigger also in the desktop layout, where it shows and hides the panel. In the mobile layout, panels are drawers that always have a trigger.
- `open` sets whether the panel starts open in the desktop layout. After that, the user opens and closes it. To open or close it from code, use `v-model:open`, [`useApp()`](/utilities/composables/use-app) for the navigation and the sidebar of **App**, or [`usePage()`](/utilities/composables/use-page) for the start and end panels of **Page**.
- In the mobile layout, the drawer always starts closed and can't be resized. Opening or closing it doesn't change `v-model:open`, and changing the value doesn't open it: use `useApp()` or `usePage()` for that.
- With `resizable`, a handle on the panel's inner edge resizes it in the desktop layout, and a double click on the handle resets the width. A panel that is also `closable` closes when its handle is dragged past its smallest width.
- The panel scrolls its content itself.

## Accessibility

- The panel adds no landmark of its own, so its content brings one, such as an `<aside>` named after it.
- The resize handle is a separator named "Resize" followed by the panel's label. It tells its current, smallest and largest width, and points to the panel it resizes.
- With the focus on the handle, the arrow keys resize the panel in steps of 10px, and Home and End resize it to its smallest and largest width.
- Dragging the handle to close the panel is a shortcut for pointers. The panel's trigger, which every `closable` panel has, closes it for keyboard and screen reader users.
- The texts of the handle are translated for English and German.

## Related components

- [**App**](/components/app): for the shell with the navigation and the sidebar.
- [**Page**](/components/page): for the frame of a page with its start and end panels.
- [**App Sidebar**](/components/app-sidebar): for the main navigation in a sidebar, which fills its panel.
