<script setup lang="ts">
import { MtApp } from "@shopware-ag/meteor-component-library";
</script>

<template>
  <!-- Only for this documentation page: the shell fills the viewport, so the
       fixed height and the breakpoint of 0, which turns off the mobile layout,
       make it fit here. Leave both out in your application. -->
  <mt-app style="--mt-app-height: 480px" :breakpoint="0">
    <template #announcement>
      <placeholder-slot name="announcement" />
    </template>

    <template #navigation>
      <placeholder-slot name="navigation" style="width: 12rem" />
    </template>

    <placeholder-slot name="default" inset />

    <template #sidebar>
      <placeholder-slot name="sidebar" inset style="width: 12rem" />
    </template>
  </mt-app>
</template>
