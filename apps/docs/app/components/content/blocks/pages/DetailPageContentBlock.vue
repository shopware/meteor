<script setup lang="ts">
import { computed, ref } from "vue";
import {
  MtActionMenuGroup,
  MtActionMenuItem,
  MtApp,
  MtAppSidebar,
  MtBadge,
  MtBrand,
  MtButton,
  MtCard,
  MtContentHeader,
  MtNumberField,
  MtPage,
  MtPanel,
  MtSelect,
  MtTabs,
  MtText,
  MtTextField,
  MtTextarea,
  MtUserMenu,
  useUnsavedChanges,
  type BreadcrumbItem,
  type NavigationSection,
} from "@shopware-ag/meteor-component-library";

// The main navigation of the application. `active` marks the current page in
// this preview. With Vue Router, leave it out: the navigation finds the page.
const sections: NavigationSection[] = [
  {
    items: [
      { label: "Dashboard", icon: "dashboard", to: "/" },
      { label: "Orders", icon: "shopping-bag", to: "/orders" },
      {
        label: "Products",
        icon: "products",
        children: [
          { label: "Overview", to: "/products", active: true },
          { label: "Categories", to: "/categories" },
        ],
      },
      { label: "Customers", icon: "users", to: "/customers" },
      { label: "Settings", icon: "cog", to: "/settings" },
    ],
  },
];

const breadcrumbs: BreadcrumbItem[] = [
  { label: "Products", to: "/products", icon: "products" },
  { label: "Running shoe Aero" },
];

// Sample data. Replace it with the record your page loads.
const savedProduct = {
  name: "Running shoe Aero",
  productNumber: "SW-10042",
  manufacturer: "aerofoot",
  description:
    "A light running shoe with a breathable mesh upper and a cushioned sole for long distances.",
  tax: "standard",
  price: 129.95,
  purchasePrice: 54.5,
  stock: 318,
  minPurchase: 1,
  active: true,
  metaTitle: "Running shoe Aero",
  metaDescription: "",
};

const product = ref(structuredClone(savedProduct));
const savedState = ref(JSON.stringify(product.value));
const isDirty = computed(
  () => JSON.stringify(product.value) !== savedState.value,
);
const isSaving = ref(false);

// Inside mt-app, this asks before a navigation or a reload discards the changes.
useUnsavedChanges(isDirty);

const manufacturerOptions = [
  { value: "aerofoot", label: "aerofoot" },
  { value: "trailworks", label: "Trailworks" },
  { value: "northpeak", label: "Northpeak" },
];

const taxOptions = [
  { value: "standard", label: "Standard rate (19%)" },
  { value: "reduced", label: "Reduced rate (7%)" },
];

const tabs = [
  { name: "general", label: "General" },
  { name: "seo", label: "SEO" },
];
const activeTab = ref("general");

function discard() {
  product.value = JSON.parse(savedState.value);
}

function save() {
  isSaving.value = true;

  // Replace the timeout with the request that saves the product.
  setTimeout(() => {
    savedState.value = JSON.stringify(product.value);
    isSaving.value = false;
  }, 800);
}
</script>

<template>
  <mt-app>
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

    <!-- The page: copy it into a route of your application, without the shell around it. -->
    <mt-page width="l" :breadcrumbs="breadcrumbs">
      <template #actions>
        <mt-button
          variant="secondary"
          size="default"
          :disabled="!isDirty"
          @click="discard"
        >
          Cancel
        </mt-button>
        <mt-button
          variant="primary"
          size="default"
          :disabled="!isDirty"
          :is-loading="isSaving"
          @click="save"
        >
          Save
        </mt-button>
      </template>

      <div class="stack">
        <mt-content-header :heading="product.name">
          <mt-badge :variant="product.active ? 'positive' : 'neutral'">
            {{ product.active ? "Active" : "Inactive" }}
          </mt-badge>
        </mt-content-header>

        <mt-tabs
          :items="tabs"
          :default-item="activeTab"
          @new-item-active="activeTab = $event"
        />

        <template v-if="activeTab === 'general'">
          <mt-card title="General information">
            <div class="stack">
              <div class="grid">
                <mt-text-field v-model="product.name" label="Name" required />
                <mt-select
                  v-model="product.manufacturer"
                  label="Manufacturer"
                  :options="manufacturerOptions"
                />
              </div>
              <mt-text-field
                v-model="product.productNumber"
                label="Product number"
                required
              />
              <mt-textarea v-model="product.description" label="Description" />
            </div>
          </mt-card>

          <mt-card title="Prices">
            <div class="grid">
              <mt-select
                v-model="product.tax"
                label="Tax rate"
                :options="taxOptions"
                :enable-search="false"
                hide-clearable-button
                required
              />
              <mt-number-field
                v-model="product.price"
                label="Price (gross)"
                :min="0"
                required
              >
                <template #suffix><mt-text size="xs">€</mt-text></template>
              </mt-number-field>
              <mt-number-field
                v-model="product.purchasePrice"
                label="Purchase price"
                :min="0"
              >
                <template #suffix><mt-text size="xs">€</mt-text></template>
              </mt-number-field>
            </div>
          </mt-card>

          <mt-card title="Stock">
            <div class="grid">
              <mt-number-field
                v-model="product.stock"
                label="Stock"
                number-type="int"
              />
              <mt-number-field
                v-model="product.minPurchase"
                label="Minimum order quantity"
                number-type="int"
                :min="1"
              />
            </div>
          </mt-card>
        </template>

        <mt-card v-else title="Search engines">
          <div class="stack">
            <mt-text-field v-model="product.metaTitle" label="Meta title" />
            <mt-textarea
              v-model="product.metaDescription"
              label="Meta description"
            />
          </div>
        </mt-card>
      </div>

      <template #panel-end>
        <mt-panel label="Details">
          <placeholder-slot inset />
        </mt-panel>
      </template>
    </mt-page>
  </mt-app>
</template>

<style scoped>
.stack {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--scale-size-16);
  align-content: start;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: var(--scale-size-16);
}
</style>
