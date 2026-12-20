import Vue from 'vue'
import Vuetify, {
  VAlert,
  VApp,
  VAppBar,
  VAppBarTitle,
  VAppBarNavIcon,
  VAvatar,
  VBtn,
  VBtnToggle,
  VCard,
  VCardTitle,
  VCardSubtitle,
  VCardText,
  VCardActions,
  VChip,
  VColorPicker,
  VContainer,
  VDialog,
  VDivider,
  VFileInput,
  VFooter,
  VExpansionPanels,
  VExpansionPanel,
  VExpansionPanelHeader,
  VExpansionPanelContent,
  VHover,
  VIcon,
  VImg,
  VList,
  VListItem,
  VListItemAction,
  VListItemTitle,
  VListItemSubtitle,
  VListItemContent,
  VListItemIcon,
  VListGroup,
  VMain,
  VMenu,
  VNavigationDrawer,
  VRow,
  VTabs,
  VTab,
  VTabsItems,
  VTabItem,
  VCol,
  VProgressLinear,
  VProgressCircular,
  VRadio,
  VRadioGroup,
  VSimpleTable,
  VSlider,
  VDatePicker,
  VTimePicker,
  VStepper,
  VStepperContent,
  VStepperHeader,
  VStepperStep,
  VSheet,
  VSpacer,
  VSwitch,
  VSystemBar,
  VTextarea,
  VTextField,
  VToolbar,
  VToolbarTitle,
  VToolbarItems,
  VTooltip,
  VCheckbox,
  VSelect,
  VSnackbar
} from 'vuetify/lib'
import { Ripple, Intersect, Touch, Resize, ClickOutside, Mutate, Scroll } from 'vuetify/lib/directives'

import 'vuetify/dist/vuetify.min.css'
import 'material-design-icons-iconfont/dist/material-design-icons.css'
import { preset } from 'vue-cli-plugin-vuetify-preset-basil/preset'
import de from 'vuetify/lib/locale/de'
import en from 'vuetify/lib/locale/en'

Vue.use(Vuetify, {
  components: {
    VAlert, VApp, VAppBar, VAppBarTitle, VAppBarNavIcon, VAvatar, VBtn, VBtnToggle, VCard, VCardTitle, VCardSubtitle, VCardText, VCardActions, VChip, VColorPicker, VContainer, VDialog, VDivider, VExpansionPanels, VExpansionPanel, VExpansionPanelHeader, VExpansionPanelContent, VFileInput, VFooter, VHover, VIcon, VImg, VList, VListItem, VListItemAction, VListItemTitle, VListItemSubtitle, VListItemContent, VListItemIcon, VListGroup, VMain, VMenu, VNavigationDrawer, VRow, VTabs, VTab, VTabsItems, VTabItem, VTooltip, VCol, VProgressLinear, VProgressCircular, VRadio, VRadioGroup, VSpacer, VSheet, VSimpleTable, VSlider, VDatePicker, VTimePicker, VStepper, VStepperContent, VStepperHeader, VStepperStep, VSwitch, VSystemBar, VTextField, VTextarea, VToolbar, VToolbarTitle, VToolbarItems, VCheckbox, VSelect, VSnackbar
  },
  directives: { Ripple, Intersect, Touch, Resize, ClickOutside, Mutate, Scroll }
})

// https://lobotuerto.com/vuetify-color-theme-builder/
export default new Vuetify({
  preset,
  icons: {
    iconfont: 'md'
  },
  rtl: false,
  // Built-in texts (pickers, "no data", pagination) in the GUI language;
  // `setLanguage` in src/locales/language.ts switches `current`.
  lang: {
    locales: { de, en },
    current: 'de'
  },
  theme: {
    dark: true,
    themes: {
      dark: {
        primary: '#3A3A3A',
        accent: '#294543',
        secondary: '#696969',
        success: '#2b4d2c',
        info: '#244661',
        warning: '#a16f32',
        error: '#7d3939',
        on: '#707000',
        off: '#000065',
        disabled: '#757575'
      },
      light: {
        primary: '#505050',
        accent: '#629988',
        secondary: '#8E8E8E',
        success: '#7BAB7C',
        info: '#7CC5FF',
        warning: '#d99445',
        error: '#ff6b6b',
        on: '#e0e040',
        off: '#536DFE',
        disabled: '#757575'
      }
    }
  }
})
