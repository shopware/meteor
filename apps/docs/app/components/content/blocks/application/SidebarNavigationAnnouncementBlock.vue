<script setup lang="ts">
import { ref } from "vue";
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtAnnouncement,
  MtApp,
  MtAppSidebar,
  MtBrand,
  MtButton,
  MtPage,
  MtPanel,
  MtUserMenu,
  type BreadcrumbItem,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

// The main navigation of the application. `active` marks the current page in
// this preview. With Vue Router, leave it out: the navigation finds the page.
const sections: NavigationSection[] = [
  {
    items: [
      { label: "Dashboard", icon: "dashboard", to: "/", active: true },
      { label: "Orders", icon: "shopping-bag", to: "/orders" },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: "/products" },
          { label: "Categories", to: "/categories" },
        ],
      },
      { label: "Customers", icon: "users", to: "/customers" },
      { label: "Settings", icon: "cog", to: "/settings" },
    ],
  },
];

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Dashboard", icon: "dashboard" },
];

// In your application, keep it closed once people close it, for example with a flag in the
// browser storage. The button in the page only brings it back to try the template again.
const isAnnouncementOpen = ref(true);
</script>

<template>
  <mt-app>
    <!-- The slot empties when the announcement closes, so the shell slides it out. -->
    <template v-if="isAnnouncementOpen" #announcement>
      <mt-announcement
        variant="attention"
        icon="tools"
        closable
        @close="isAnnouncementOpen = false"
      >
        Planned maintenance on Sunday from 2:00 to 4:00 AM CET.
        <a href="#">Learn more</a>
      </mt-announcement>
    </template>

    <template #navigation>
      <mt-panel resizable>
        <mt-app-sidebar :sections="sections">
          <template #header>
            <mt-brand heading="Shopware" subheading="Meteor" />
          </template>

          <template #footer>
            <mt-user-menu name="Jane Doe" subheading="Administrator">
              <mt-action-menu-group>
                <mt-action-menu-item icon="sign-out" variant="critical">
                  Log out
                </mt-action-menu-item>
              </mt-action-menu-group>
            </mt-user-menu>
          </template>
        </mt-app-sidebar>
      </mt-panel>
    </template>

    <mt-page width="l" :breadcrumbs="breadcrumbs">
      <template v-if="!isAnnouncementOpen" #actions>
        <mt-button
          variant="secondary"
          size="default"
          @click="isAnnouncementOpen = true"
        >
          Show announcement
        </mt-button>
      </template>

      <placeholder-slot style="height: 24rem" />
    </mt-page>
  </mt-app>
</template>
