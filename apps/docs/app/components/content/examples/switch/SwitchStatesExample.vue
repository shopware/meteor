<script setup lang="ts">
import MtSwitch from "@shopware-ag/meteor-component-library/MtSwitch";
</script>

<template>
  <mt-switch :model-value="false" label="Off" />
  <mt-switch :model-value="true" label="On" />
  <mt-switch :model-value="false" label="Off, disabled" disabled />
  <mt-switch :model-value="true" label="On, disabled" disabled />
  <mt-switch
    :model-value="false"
    label="Off, with error"
    :error="{ detail: 'Turn this on to continue.' }"
  />
  <mt-switch
    :model-value="true"
    label="On, with error"
    :error="{ detail: 'Turn this off to continue.' }"
  />
</template>
