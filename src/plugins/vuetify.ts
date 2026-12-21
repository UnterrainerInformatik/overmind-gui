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
  // One dark theme (openspec change `design-tokens-and-readability`, D2/D3).
  // `customProperties` emits every colour as `--v-<name>-base`; the colour
  // tokens in src/styles/tokens/_colors.scss point to them.
  theme: {
    dark: true,
    options: {
      customProperties: true
    },
    themes: {
      dark: {
        primary: '#3A3A3A',
        accent: '#004D40',
        secondary: '#8A8A8A',
        success: '#2E7D32',
        info: '#37474F',
        warning: '#FFB300',
        error: '#D50000',
        on: '#707000',
        off: '#18306F',
        disabled: '#8A8A8A'
      }
    }
  }
})
