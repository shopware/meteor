<script setup lang="ts">
import MtInlineAlert from "@shopware-ag/meteor-component-library/MtInlineAlert";
import MtLink from "@shopware-ag/meteor-component-library/MtLink";
import MtTooltip from "@shopware-ag/meteor-component-library/MtTooltip";
</script>

<template>
  <mt-inline-alert variant="info">
    Read the
    <mt-link as="a" to="#" variant="neutral">documentation</mt-link>
    or ask in the
    <mt-tooltip content="Questions and answers from other merchants and developers">
      <template #default="params">
        <mt-link
          as="a"
          to="#"
          variant="neutral"
          type="external"
          v-bind="params"
        >
          community forum
        </mt-link>
      </template>
    </mt-tooltip>
    if you get stuck.
  </mt-inline-alert>
</template>
