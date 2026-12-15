<script setup lang="ts">
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtUserMenu,
} from "@shopware-ag/meteor-component-library";
</script>

<template>
  <div style="width: 320px">
    <mt-user-menu name="Max Mustermann" subtitle="Administrator">
      <mt-action-menu-group>
        <mt-action-menu-item icon="user"> Your profile </mt-action-menu-item>
        <mt-action-menu-item icon="cog"> Settings </mt-action-menu-item>
      </mt-action-menu-group>

      <mt-action-menu-group>
        <mt-action-menu-item icon="sign-out" variant="critical">
          Log out
        </mt-action-menu-item>
      </mt-action-menu-group>
    </mt-user-menu>
  </div>
</template>
