import MtDatepicker from "./components/mt-datepicker/mt-datepicker.vue";
import MtBanner from "./components/mt-banner/mt-banner.vue";
import MtBreadcrumb, { type BreadcrumbItem } from "./components/mt-breadcrumb/mt-breadcrumb.vue";
import MtBadge from "./components/mt-badge/mt-badge.vue";
import MtLoader from "./components/mt-loader/mt-loader.vue";
import MtProgressBar from "./components/mt-progress-bar/mt-progress-bar.vue";
import MtButton from "./components/mt-button/mt-button.vue";
import MtChart, { type ChartOptions } from "./components/mt-chart/mt-chart.vue";
import MtCheckbox from "./components/mt-checkbox/mt-checkbox.vue";
import MtRadioGroupRoot from "./components/mt-radio-group/mt-radio-group-root.vue";
import MtRadioGroupIndicator from "./components/mt-radio-group/mt-radio-group-indicator.vue";
import MtRadioGroupList from "./components/mt-radio-group/mt-radio-group-list.vue";
import MtRadioGroupItem from "./components/mt-radio-group/mt-radio-group-item.vue";
import MtRadioGroupCardItem from "./components/mt-radio-group/mt-radio-group-card-item.vue";
import MtRadioGroupCustomItem from "./components/mt-radio-group/mt-radio-group-custom-item.vue";
import MtColorpicker from "./components/mt-colorpicker/mt-colorpicker.vue";
import MtDivider from "./components/mt-divider/mt-divider.vue";
import MtEmailField from "./components/mt-email-field/mt-email-field.vue";
import MtHelpText from "./components/mt-help-text/mt-help-text.vue";
import MtLink from "./components/mt-link/mt-link.vue";
import MtNumberField from "./components/mt-number-field/mt-number-field.vue";
import MtPasswordField from "./components/mt-password-field/mt-password-field.vue";
import MtSelect from "./components/mt-select/mt-select.vue";
import MtBrand from "./components/mt-brand/mt-brand.vue";
import MtAppSidebar from "./components/mt-app-sidebar/mt-app-sidebar.vue";
import MtAppHeader from "./components/mt-app-header/mt-app-header.vue";
import MtUserMenu from "./components/mt-user-menu/mt-user-menu.vue";
import MtUser from "./components/mt-user/mt-user.vue";
import MtSlider from "@/components/mt-slider/mt-slider.vue";
import MtSwitch from "./components/mt-switch/mt-switch.vue";
import MtTextField from "./components/mt-text-field/mt-text-field.vue";
import MtTextarea from "./components/mt-textarea/mt-textarea.vue";
import MtIcon from "./components/mt-icon/mt-icon.vue";
import MtCard from "./components/mt-card/mt-card.vue";
import MtEmptyState from "./components/mt-empty-state/mt-empty-state.vue";
import MtGrantPermissionServiceBanner from "./components/_internal/mt-grant-permission-service-banner/mt-grant-permission-service-banner.vue";
import MtTabs from "./components/mt-tabs/mt-tabs.vue";
import MtDataTable from "./components/mt-data-table/mt-data-table.vue";
import MtPagination from "./components/mt-pagination/mt-pagination.vue";
import MtSkeletonBar from "./components/mt-skeleton-bar/mt-skeleton-bar.vue";
import MtToast, { type Toast } from "./components/mt-toast/mt-toast.vue";
import MtSnackbar from "./components/mt-snackbar/mt-snackbar.vue";
import MtAvatar from "./components/mt-avatar/mt-avatar.vue";
import MtExtensionIcon from "./components/mt-extension-icon/mt-extension-icon.vue";
import MtFileIcon from "./components/mt-file-icon/mt-file-icon.vue";
import type { MtFileIconCategory } from "./components/mt-file-icon/mt-file-icon-formats";
import MtNavigation from "./components/mt-navigation/mt-navigation.vue";
import MtScrollArea from "./components/mt-scroll-area/mt-scroll-area.vue";
import MtStepper, { type StepperStep } from "./components/mt-stepper/mt-stepper.vue";
import type {
  NavigationActiveMatcher,
  NavigationItem,
  NavigationLinkComponent,
  NavigationLinkTarget,
  NavigationOrientation,
  NavigationSection,
} from "./components/mt-navigation/mt-navigation.vue";
import {
  useSnackbar,
  type Snackbar,
  type SnackbarLink,
} from "./components/mt-snackbar/composables/use-snackbar";
import MtPromoBadge from "./components/mt-promo-badge/mt-promo-badge.vue";
import MtStatusDot from "./components/mt-status-dot/mt-status-dot.vue";
import MtInlineAlert from "./components/mt-inline-alert/mt-inline-alert.vue";
import MtPopover from "./components/mt-popover/mt-popover.vue";
import MtPopoverItem from "./components/mt-popover-item/mt-popover-item.vue";
import MtPopoverItemResult from "./components/mt-popover-item-result/mt-popover-item-result.vue";
import MtFloatingUi from "./components/mt-floating-ui/mt-floating-ui.vue";
import MtModal from "./components/mt-modal/mt-modal.vue";
import MtModalRoot from "./components/mt-modal/sub-components/mt-modal-root.vue";
import MtModalClose from "./components/mt-modal/sub-components/mt-modal-close.vue";
import MtModalTrigger from "./components/mt-modal/sub-components/mt-modal-trigger.vue";
import MtModalAction from "./components/mt-modal/sub-components/mt-modal-action.vue";
import MtText from "./components/mt-text/mt-text.vue";
import MtInset from "./components/mt-inset/mt-inset.vue";
import MtThemeProvider from "./components/mt-theme-provider/mt-theme-provider.vue";
import MtThemeSelect from "./components/mt-theme-select/mt-theme-select.vue";
import {
  useTheme,
  type Theme,
  type ResolvedTheme,
  type UseThemeOptions,
  type UseThemeReturn,
} from "./composables/useTheme";
import {
  useServicePermission,
  type UseServicePermissionReturn,
} from "./composables/useServicePermission";
import TooltipDirective from "./directives/tooltip.directive";
import DeviceHelperPlugin from "./plugin/device-helper.plugin";
import MtTooltip from "./components/mt-tooltip/mt-tooltip.vue";
import MtTextEditor from "./components/mt-text-editor/mt-text-editor.vue";
import MtTextEditorToolbarButton from "./components/mt-text-editor/_internal/mt-text-editor-toolbar-button.vue";
import MtSearch from "./components/mt-search/mt-search.vue";
import MtUrlField from "./components/mt-url-field/mt-url-field.vue";
import MtUnitField from "./components/mt-unit-field/mt-unit-field.vue";
import MtEntityDataTable from "./components/mt-entity-data-table/mt-entity-data-table.vue";
import MtEntitySelect from "./components/mt-entity-select/mt-entity-select.vue";
import MtActionMenu from "./components/mt-action-menu/mt-action-menu.vue";
import MtActionMenuItem from "./components/mt-action-menu-item/mt-action-menu-item.vue";
import MtActionMenuGroup from "./components/mt-action-menu-group/mt-action-menu-group.vue";
import MtCollapsible from "./components/mt-collapsible/mt-collapsible.vue";
import MtCollapsibleTrigger from "./components/mt-collapsible/mt-collapsible-trigger.vue";
import MtCollapsibleContent from "./components/mt-collapsible/mt-collapsible-content.vue";
import {
  DropdownMenuRoot,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuSub,
} from "reka-ui";
import MtAnnouncement from "./components/mt-announcement/mt-announcement.vue";
import MtApp from "./components/mt-app/mt-app.vue";
import MtAppPanelTrigger from "./components/mt-app/mt-app-panel-trigger.vue";
import MtPanel from "./components/mt-panel/mt-panel.vue";
import { useApp, type MtAppContext, type MtAppPanel } from "./components/mt-app/composables/useApp";
import { useAppRegions, type MtAppRegions } from "./components/mt-app/composables/useAppRegions";
import { useAppLoading } from "./components/mt-app/composables/useAppLoading";
import { useUnsavedChanges } from "./components/mt-app/composables/useUnsavedChanges";
import {
  usePage,
  type MtPageContext,
  type MtPagePanel,
} from "./components/mt-page/composables/usePage";
import MtContainer from "./components/mt-container/mt-container.vue";
import MtPage from "./components/mt-page/mt-page.vue";
import MtContentHeader from "./components/mt-content-header/mt-content-header.vue";
import MtLayout from "./components/mt-layout/mt-layout.vue";
// Import global styling
import "./assets/css/all.css";

// Importing types
import type { Filter, Option } from "./components/mt-data-table/mt-data-table.interfaces";

export {
  MtBanner,
  MtBreadcrumb,
  MtBadge,
  MtLoader,
  MtProgressBar,
  MtButton,
  MtCheckbox,
  MtRadioGroupRoot,
  MtRadioGroupIndicator,
  MtRadioGroupList,
  MtRadioGroupItem,
  MtRadioGroupCardItem,
  MtRadioGroupCustomItem,
  MtColorpicker,
  MtDatepicker,
  MtDivider,
  MtEmailField,
  MtChart,
  MtLink,
  MtNumberField,
  MtPasswordField,
  MtSelect,
  MtBrand,
  MtAppSidebar,
  MtAppHeader,
  MtUserMenu,
  MtUser,
  MtAnnouncement,
  MtApp,
  MtAppPanelTrigger,
  MtPanel,
  MtPage,
  MtContainer,
  MtContentHeader,
  MtLayout,
  MtSlider,
  MtSwitch,
  MtTextField,
  MtTextarea,
  MtTextEditor,
  MtTextEditorToolbarButton,
  MtIcon,
  MtCard,
  MtEmptyState,
  MtGrantPermissionServiceBanner,
  MtHelpText,
  MtTabs,
  MtDataTable,
  MtPagination,
  MtSkeletonBar,
  /**
   * @deprecated tag:v6 - Will be removed in the next major version. Use `mt-snackbar` with `useSnackbar` instead.
   */
  MtToast,
  MtSnackbar,
  MtPromoBadge,
  MtStatusDot,
  MtInlineAlert,
  MtPopover,
  MtPopoverItem,
  MtPopoverItemResult,
  MtTooltip,
  MtFloatingUi,
  MtModal,
  MtModalRoot,
  MtModalTrigger,
  MtModalClose,
  MtModalAction,
  MtText,
  MtInset,
  MtSearch,
  MtUrlField,
  MtThemeProvider,
  MtThemeSelect,
  MtUnitField,
  MtEntityDataTable,
  MtEntitySelect,
  TooltipDirective,
  MtAvatar,
  MtExtensionIcon,
  MtFileIcon,
  MtNavigation,
  MtScrollArea,
  MtStepper,
  type NavigationActiveMatcher,
  type NavigationItem,
  type NavigationLinkComponent,
  type NavigationLinkTarget,
  type NavigationOrientation,
  type NavigationSection,
  MtActionMenu,
  MtActionMenuItem,
  MtActionMenuGroup,
  MtCollapsible,
  MtCollapsibleTrigger,
  MtCollapsibleContent,
  DropdownMenuRoot as MtDropdownMenuRoot,
  DropdownMenuPortal as MtDropdownMenuPortal,
  DropdownMenuTrigger as MtDropdownMenuTrigger,
  DropdownMenuSub as MtDropdownMenuSub,
  DeviceHelperPlugin,
  useSnackbar,
  useTheme,
  useApp,
  useAppRegions,
  useAppLoading,
  useUnsavedChanges,
  usePage,
  useServicePermission,
  type UseServicePermissionReturn,
  // @deprecated
  MtBanner as SwBanner,
  // @deprecated
  MtLoader as SwLoader,
  // @deprecated
  MtProgressBar as SwProgressBar,
  // @deprecated
  MtButton as SwButton,
  // @deprecated
  MtCheckbox as SwCheckbox,
  // @deprecated
  MtColorpicker as SwColorpicker,
  // @deprecated
  MtDatepicker as SwDatepicker,
  // @deprecated
  MtEmailField as SwEmailField,
  // @deprecated
  MtNumberField as SwNumberField,
  // @deprecated
  MtPasswordField as SwPasswordField,
  // @deprecated
  MtSelect as SwSelect,
  // @deprecated
  MtSwitch as SwSwitch,
  // @deprecated
  MtTextField as SwTextField,
  // @deprecated
  MtTextarea as SwTextarea,
  // @deprecated
  MtIcon as SwIcon,
  // @deprecated
  MtCard as SwCard,
  // @deprecated
  MtTabs as SwTabs,
  // @deprecated
  MtDataTable as SwDataTable,
  // @deprecated
  MtPagination as SwPagination,
  // @deprecated
  MtSkeletonBar as SwSkeletonBar,
};

// Exporting types
export type {
  Filter,
  Option,
  Toast,
  Snackbar,
  SnackbarLink,
  ChartOptions,
  BreadcrumbItem,
  StepperStep,
};
export type { Theme, ResolvedTheme, UseThemeOptions, UseThemeReturn };
export type { MtFileIconCategory };
export type { Editor } from "@tiptap/vue-3";
export type { default as Link } from "@tiptap/extension-link";
export type { MtAppContext, MtAppPanel, MtAppRegions, MtPageContext, MtPagePanel };
