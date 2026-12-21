<script setup lang="ts">
import MtModalRoot from "@shopware-ag/meteor-component-library/MtModalRoot";
import MtModal from "@shopware-ag/meteor-component-library/MtModal";
import MtModalTrigger from "@shopware-ag/meteor-component-library/MtModalTrigger";
import MtModalClose from "@shopware-ag/meteor-component-library/MtModalClose";
import MtModalAction from "@shopware-ag/meteor-component-library/MtModalAction";
import MtButton from "@shopware-ag/meteor-component-library/MtButton";
import MtLink from "@shopware-ag/meteor-component-library/MtLink";
</script>

<template>
  <mt-modal-root>
    <mt-modal-trigger :as="MtButton">Open modal</mt-modal-trigger>

    <mt-modal title="Add shipping method">
      <template #default>Modal content</template>

      <template #footer>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
          <mt-link as="a" to="#" type="external">Learn more</mt-link>

          <div style="display: flex; gap: 8px">
            <mt-modal-close :as="MtButton" variant="secondary">Cancel</mt-modal-close>
            <mt-modal-action :as="MtButton" variant="primary" @click="(done) => done()">
              Save
            </mt-modal-action>
          </div>
        </div>
      </template>
    </mt-modal>
  </mt-modal-root>
</template>
