import registry from "../../registry.json";
import { keywords } from "./keywords";
import { accordion } from "./accordion";
import { accountHealth } from "./account-health";
import { actionButton } from "./action-button";
import { activityFeed } from "./activity-feed";
import { activityHeatmap } from "./activity-heatmap";
import { activityRings } from "./activity-rings";
import { addToCart } from "./add-to-cart";
import { agentConsole } from "./agent-console";
import { agentHandoffs } from "./agent-handoffs";
import { agentRun } from "./agent-run";
import { agentSchedules } from "./agent-schedules";
import { agentStatus } from "./agent-status";
import { agentSteps } from "./agent-steps";
import { agentTasks } from "./agent-tasks";
import { agentTeam } from "./agent-team";
import { agentTimeline } from "./agent-timeline";
import { aiChat } from "./ai-chat";
import { aiCommand } from "./ai-command";
import { aiSearch } from "./ai-search";
import { aiSearchBar } from "./ai-search-bar";
import { aiSidePanel } from "./ai-side-panel";
import { aiWriter } from "./ai-writer";
import { alert } from "./alert";
import { alertRules } from "./alert-rules";
import { analytics } from "./analytics";
import { animatedCounter } from "./animated-counter";
import { apiKeys } from "./api-keys";
import { appShell } from "./app-shell";
import { appSidebar } from "./app-sidebar";
import { approval } from "./approval";
import { approvalQueue } from "./approval-queue";
import { areaChart } from "./area-chart";
import { askYourData } from "./ask-your-data";
import { audioPlayer } from "./audio-player";
import { avatar } from "./avatar";
import { avatarGroup } from "./avatar-group";
import { avatarUpload } from "./avatar-upload";
import { badge } from "./badge";
import { banner } from "./banner";
import { barChart } from "./bar-chart";
import { barChartRace } from "./bar-chart-race";
import { beeswarmChart } from "./beeswarm-chart";
import { billingOverview } from "./billing-overview";
import { billingToggle } from "./billing-toggle";
import { booking } from "./booking";
import { bottomSheet } from "./bottom-sheet";
import { breadcrumb } from "./breadcrumb";
import { brushChart } from "./brush-chart";
import { budgetReport } from "./budget-report";
import { bulkActions } from "./bulk-actions";
import { button } from "./button";
import { buttonGroup } from "./button-group";
import { calendar } from "./calendar";
import { callSummary } from "./call-summary";
import { cancelPlan } from "./cancel-plan";
import { candlestickChart } from "./candlestick-chart";
import { card } from "./card";
import { cardFields } from "./card-fields";
import { cardStack } from "./card-stack";
import { carousel } from "./carousel";
import { celebrateButton } from "./celebrate-button";
import { changelog } from "./changelog";
import { chartRangePicker } from "./chart-range-picker";
import { chartReplay } from "./chart-replay";
import { chatThread } from "./chat-thread";
import { checkbox } from "./checkbox";
import { checklist } from "./checklist";
import { checkout } from "./checkout";
import { chipGroup } from "./chip-group";
import { chordChart } from "./chord-chart";
import { codeBlock } from "./code-block";
import { codeDiff } from "./code-diff";
import { codeField } from "./code-field";
import { codeReview } from "./code-review";
import { codeSteps } from "./code-steps";
import { codeSuggestion } from "./code-suggestion";
import { colorPicker } from "./color-picker";
import { combobox } from "./combobox";
import { commandMenu } from "./command-menu";
import { comments } from "./comments";
import { commitGraph } from "./commit-graph";
import { comparisonTable } from "./comparison-table";
import { confirmButton } from "./confirm-button";
import { connectApps } from "./connect-apps";
import { contact } from "./contact";
import { contacts } from "./contacts";
import { contextMenu } from "./context-menu";
import { contextMeter } from "./context-meter";
import { conversation } from "./conversation";
import { cookieBanner } from "./cookie-banner";
import { copyButton } from "./copy-button";
import { costCalculator } from "./cost-calculator";
import { countdown } from "./countdown";
import { coverFlow } from "./cover-flow";
import { creditCardStack } from "./credit-card-stack";
import { cta } from "./cta";
import { dashboard } from "./dashboard";
import { dataGrid } from "./data-grid";
import { dataTable } from "./data-table";
import { datePicker } from "./date-picker";
import { dateRangePicker } from "./date-range-picker";
import { dateTimePicker } from "./date-time-picker";
import { detailsList } from "./details-list";
import { dialog } from "./dialog";
import { directory } from "./directory";
import { docsSidebar } from "./docs-sidebar";
import { docsSite } from "./docs-site";
import { documentReader } from "./document-reader";
import { domainSetup } from "./domain-setup";
import { donutChart } from "./donut-chart";
import { dotLoader } from "./dot-loader";
import { drawer } from "./drawer";
import { drawerStack } from "./drawer-stack";
import { drawingPad } from "./drawing-pad";
import { dropdownMenu } from "./dropdown-menu";
import { elasticSlider } from "./elastic-slider";
import { emailLinkLogin } from "./email-link-login";
import { emojiPicker } from "./emoji-picker";
import { emptyPicture } from "./empty-picture";
import { emptyState } from "./empty-state";
import { enrichColumn } from "./enrich-column";
import { envVariables } from "./env-variables";
import { expandableCard } from "./expandable-card";
import { expandableText } from "./expandable-text";
import { expandingSearch } from "./expanding-search";
import { expandingSelect } from "./expanding-select";
import { faq } from "./faq";
import { featureIntro } from "./feature-intro";
import { featureVoting } from "./feature-voting";
import { features } from "./features";
import { feedbackBoard } from "./feedback-board";
import { feedbackButton } from "./feedback-button";
import { field } from "./field";
import { fileBrowser } from "./file-browser";
import { fileUpload } from "./file-upload";
import { filterBar } from "./filter-bar";
import { flowDiagram } from "./flow-diagram";
import { footer } from "./footer";
import { funnelChart } from "./funnel-chart";
import { gauge } from "./gauge";
import { generationStats } from "./generation-stats";
import { goals } from "./goals";
import { helpCenter } from "./help-center";
import { hero } from "./hero";
import { histogram } from "./histogram";
import { histogramSlider } from "./histogram-slider";
import { holdToConfirm } from "./hold-to-confirm";
import { horizonChart } from "./horizon-chart";
import { hoverCard } from "./hover-card";
import { iconMorph } from "./icon-morph";
import { imageCompare } from "./image-compare";
import { imageGeneration } from "./image-generation";
import { imageZoom } from "./image-zoom";
import { importWizard } from "./import-wizard";
import { infoTip } from "./info-tip";
import { inlineConfirm } from "./inline-confirm";
import { inlineEdit } from "./inline-edit";
import { input } from "./input";
import { inputGroup } from "./input-group";
import { insightCard } from "./insight-card";
import { installSnippet } from "./install-snippet";
import { invitePeople } from "./invite-people";
import { invoices } from "./invoices";
import { journeyFlow } from "./journey-flow";
import { jsonViewer } from "./json-viewer";
import { kanban } from "./kanban";
import { kbd } from "./kbd";
import { knowledgeBase } from "./knowledge-base";
import { landingPage } from "./landing-page";
import { layerView } from "./layer-view";
import { layoutSwitch } from "./layout-switch";
import { leadList } from "./lead-list";
import { lensSlider } from "./lens-slider";
import { lineChart } from "./line-chart";
import { linkPreview } from "./link-preview";
import { list } from "./list";
import { liveChart } from "./live-chart";
import { liveCursors } from "./live-cursors";
import { login } from "./login";
import { loginSplit } from "./login-split";
import { logoGrid } from "./logo-grid";
import { logoMarquee } from "./logo-marquee";
import { logos } from "./logos";
import { mailSidebar } from "./mail-sidebar";
import { manifesto } from "./manifesto";
import { markdown } from "./markdown";
import { meetingFinder } from "./meeting-finder";
import { members } from "./members";
import { mentionInput } from "./mention-input";
import { message } from "./message";
import { metricExplorer } from "./metric-explorer";
import { modelCard } from "./model-card";
import { modelCompare } from "./model-compare";
import { modelPicker } from "./model-picker";
import { modelRace } from "./model-race";
import { moneyInput } from "./money-input";
import { monthCalendar } from "./month-calendar";
import { multiSelect } from "./multi-select";
import { navigationMenu } from "./navigation-menu";
import { nestedTable } from "./nested-table";
import { newsletter } from "./newsletter";
import { notificationCenter } from "./notification-center";
import { notificationSettings } from "./notification-settings";
import { numberField } from "./number-field";
import { onboardingChecklist } from "./onboarding-checklist";
import { onboardingSteps } from "./onboarding-steps";
import { onboardingSurvey } from "./onboarding-survey";
import { oneTimeCode } from "./one-time-code";
import { orbit } from "./orbit";
import { orderSummary } from "./order-summary";
import { orderTracking } from "./order-tracking";
import { pageHeader } from "./page-header";
import { pagination } from "./pagination";
import { passwordField } from "./password-field";
import { passwordStrength } from "./password-strength";
import { phoneInput } from "./phone-input";
import { photoViewer } from "./photo-viewer";
import { photoWall } from "./photo-wall";
import { pivotTable } from "./pivot-table";
import { planComparison } from "./plan-comparison";
import { planMatrix } from "./plan-matrix";
import { popover } from "./popover";
import { presenceStack } from "./presence-stack";
import { pricing } from "./pricing";
import { pricingCalculator } from "./pricing-calculator";
import { productList } from "./product-list";
import { productPage } from "./product-page";
import { productTour } from "./product-tour";
import { productViewer } from "./product-viewer";
import { products } from "./products";
import { profilePage } from "./profile-page";
import { progress } from "./progress";
import { projectBoard } from "./project-board";
import { promoCode } from "./promo-code";
import { promptCache } from "./prompt-cache";
import { promptEditor } from "./prompt-editor";
import { promptInput } from "./prompt-input";
import { providerKeys } from "./provider-keys";
import { providerStatus } from "./provider-status";
import { pullToRefresh } from "./pull-to-refresh";
import { quantityStepper } from "./quantity-stepper";
import { quickActions } from "./quick-actions";
import { radarChart } from "./radar-chart";
import { radioCards } from "./radio-cards";
import { radioGroup } from "./radio-group";
import { rating } from "./rating";
import { reactions } from "./reactions";
import { reasoning } from "./reasoning";
import { redaction } from "./redaction";
import { referralCard } from "./referral-card";
import { regionMap } from "./region-map";
import { releaseChecklist } from "./release-checklist";
import { repeatFields } from "./repeat-fields";
import { resizablePanels } from "./resizable-panels";
import { responseFeedback } from "./response-feedback";
import { retention } from "./retention";
import { revenueChanges } from "./revenue-changes";
import { revenueExplorer } from "./revenue-explorer";
import { ridgelineChart } from "./ridgeline-chart";
import { roadmap } from "./roadmap";
import { roles } from "./roles";
import { rollingText } from "./rolling-text";
import { sankeyChart } from "./sankey-chart";
import { scatterChart } from "./scatter-chart";
import { scrollArea } from "./scroll-area";
import { scrollShowcase } from "./scroll-showcase";
import { scrubInput } from "./scrub-input";
import { searchField } from "./search-field";
import { seatManager } from "./seat-manager";
import { seatMap } from "./seat-map";
import { securitySettings } from "./security-settings";
import { segmentedControl } from "./segmented-control";
import { select } from "./select";
import { settingsSearch } from "./settings-search";
import { shapeLoader } from "./shape-loader";
import { sharePanel } from "./share-panel";
import { shareSheet } from "./share-sheet";
import { shortcutRecorder } from "./shortcut-recorder";
import { sidebar } from "./sidebar";
import { signInOptions } from "./sign-in-options";
import { signUp } from "./sign-up";
import { signaturePad } from "./signature-pad";
import { siteHeader } from "./site-header";
import { siteHeaderLarge } from "./site-header-large";
import { skeleton } from "./skeleton";
import { skeletonReveal } from "./skeleton-reveal";
import { slideToConfirm } from "./slide-to-confirm";
import { slider } from "./slider";
import { slopeChart } from "./slope-chart";
import { smallCharts } from "./small-charts";
import { sortableList } from "./sortable-list";
import { sources } from "./sources";
import { sparkline } from "./sparkline";
import { spendAlert } from "./spend-alert";
import { spinner } from "./spinner";
import { splitBar } from "./split-bar";
import { splitButton } from "./split-button";
import { spoiler } from "./spoiler";
import { statCard } from "./stat-card";
import { statsBand } from "./stats-band";
import { statusDot } from "./status-dot";
import { stepForm } from "./step-form";
import { stepper } from "./stepper";
import { storyStage } from "./story-stage";
import { streamChart } from "./stream-chart";
import { sunburstChart } from "./sunburst-chart";
import { supportInbox } from "./support-inbox";
import { supportWidget } from "./support-widget";
import { swipeActions } from "./swipe-actions";
import { switchDocs } from "./switch";
import { tabBar } from "./tab-bar";
import { table } from "./table";
import { tableOfContents } from "./table-of-contents";
import { tabs } from "./tabs";
import { tagInput } from "./tag-input";
import { team } from "./team";
import { terminal } from "./terminal";
import { testResults } from "./test-results";
import { testimonials } from "./testimonials";
import { textEditor } from "./text-editor";
import { textMorph } from "./text-morph";
import { textReveal } from "./text-reveal";
import { textShimmer } from "./text-shimmer";
import { textarea } from "./textarea";
import { themeRise } from "./theme-rise";
import { themeSplit } from "./theme-split";
import { themeSwitcher } from "./theme-switcher";
import { thumbnail } from "./thumbnail";
import { ticket } from "./ticket";
import { ticketRouter } from "./ticket-router";
import { tiltCard } from "./tilt-card";
import { timeAgo } from "./time-ago";
import { timeDial } from "./time-dial";
import { timePicker } from "./time-picker";
import { timeline } from "./timeline";
import { titleReveal } from "./title-reveal";
import { toastDocs } from "./toast";
import { toastStack } from "./toast-stack";
import { toggleGroup } from "./toggle-group";
import { toolCall } from "./tool-call";
import { toolServers } from "./tool-servers";
import { toolbar } from "./toolbar";
import { tooltip } from "./tooltip";
import { topBar } from "./top-bar";
import { traceViewer } from "./trace-viewer";
import { trading } from "./trading";
import { trainingRun } from "./training-run";
import { transferList } from "./transfer-list";
import { translateText } from "./translate-text";
import { treeView } from "./tree-view";
import { treemap } from "./treemap";
import { trialBanner } from "./trial-banner";
import { twoFactorSetup } from "./two-factor-setup";
import { undoToast } from "./undo-toast";
import { upgradePrompt } from "./upgrade-prompt";
import { uptimeStatus } from "./uptime-status";
import { usageBilling } from "./usage-billing";
import { usageMeter } from "./usage-meter";
import { userMenu } from "./user-menu";
import { voiceInput } from "./voice-input";
import { voiceMode } from "./voice-mode";
import { voiceRecorder } from "./voice-recorder";
import { waffleChart } from "./waffle-chart";
import { wallet } from "./wallet";
import { waveText } from "./wave-text";
import { webhookTester } from "./webhook-tester";
import { webhooks } from "./webhooks";
import { weekCalendar } from "./week-calendar";
import { wheelPicker } from "./wheel-picker";
import { workflowBuilder } from "./workflow-builder";
import { workspaceSwitcher } from "./workspace-switcher";
import type { ComponentDocs } from "./types";

// The title and description come from registry.json, so the site and the install files always match.
function withRegistry(docs: ComponentDocs[], section: "components" | "blocks" | "screens") {
  return docs.map((entry) => {
    const item = registry.items.find(({ name }) => name === entry.name);
    if (!item) throw new Error(`${entry.name} is missing from registry.json`);
    return {
      ...entry,
      fullPage: section === "screens" || entry.fullPage,
      title: item.title,
      description: item.description,
      keywords: keywords[entry.name] ?? [],
      files: item.files.map(({ path }) => path.replace("registry/", "")),
      section,
      href: `/${section}/${entry.name}`,
    };
  });
}

// The order here is the order on the site.
export const componentGroups = [
  {
    title: "AI",
    items: withRegistry(
      [agentStatus, agentSteps, approval, codeDiff, markdown, message, promptInput, toolCall, agentHandoffs, agentTimeline, contextMeter, modelPicker, chatThread, reasoning, responseFeedback, sources, voiceInput, codeSuggestion, liveCursors, translateText, generationStats, modelCard, aiSearchBar, promptCache, providerStatus],
      "components",
    ),
  },
  {
    title: "Actions",
    items: withRegistry(
      [button, dropdownMenu, buttonGroup, confirmButton, contextMenu, copyButton, holdToConfirm, iconMorph, themeSwitcher, reactions, actionButton, quickActions, slideToConfirm, splitButton, toolbar, addToCart, celebrateButton, inlineConfirm, themeRise, themeSplit],
      "components",
    ),
  },
  {
    title: "Forms",
    items: withRegistry(
      [field, input, textarea, passwordField, searchField, numberField, codeField, promoCode, cardFields, select, combobox, checkbox, radioGroup, switchDocs, chipGroup, moneyInput, multiSelect, phoneInput, radioCards, rating, scrubInput, segmentedControl, slider, tagInput, toggleGroup, colorPicker, passwordStrength, quantityStepper, emojiPicker, inlineEdit, textEditor, signInOptions, mentionInput, inputGroup, repeatFields, shortcutRecorder, transferList, voiceRecorder, billingToggle, drawingPad, elasticSlider, expandingSearch, expandingSelect, histogramSlider, lensSlider],
      "components",
    ),
  },
  {
    title: "Dates and files",
    items: withRegistry(
      [calendar, datePicker, timePicker, avatarUpload, fileUpload, signaturePad, dateTimePicker, wheelPicker, dateRangePicker, timeDial],
      "components",
    ),
  },
  {
    title: "Content",
    items: withRegistry(
      [card, badge, avatar, tabs, accordion, audioPlayer, cardStack, expandableCard, imageCompare, imageZoom, linkPreview, photoWall, spoiler, ticket, orbit, tiltCard, coverFlow, installSnippet, logoGrid, thumbnail],
      "components",
    ),
  },
  {
    title: "Data",
    items: withRegistry(
      [table, statCard, lineChart, avatarGroup, codeBlock, kbd, pagination, sortableList, timeline, treeView, carousel, jsonViewer, dataGrid, filterBar, nestedTable, dataTable, countdown, detailsList, swipeActions, commitGraph, creditCardStack, featureVoting, list, planMatrix, presenceStack],
      "components",
    ),
  },
  {
    title: "Charts",
    items: withRegistry(
      [activityHeatmap, areaChart, barChart, donutChart, gauge, sparkline, funnelChart, radarChart, sankeyChart, treemap, activityRings, beeswarmChart, histogram, liveChart, scatterChart, slopeChart, streamChart, waffleChart, candlestickChart, chordChart, flowDiagram, horizonChart, ridgelineChart, sunburstChart, barChartRace, brushChart, chartRangePicker, splitBar],
      "components",
    ),
  },
  {
    title: "Text",
    items: withRegistry(
      [textShimmer, animatedCounter, textReveal, timeAgo, codeSteps, terminal, textMorph, rollingText, titleReveal, waveText],
      "components",
    ),
  },
  {
    title: "Navigation",
    items: withRegistry(
      [breadcrumb, navigationMenu, tableOfContents, userMenu, workspaceSwitcher, tabBar],
      "components",
    ),
  },
  {
    title: "Layout",
    items: withRegistry(
      [scrollArea, expandableText, resizablePanels, appShell],
      "components",
    ),
  },
  {
    title: "Overlays",
    items: withRegistry(
      [dialog, tooltip, toastDocs, popover, commandMenu, drawer, hoverCard, sharePanel, photoViewer, bottomSheet, infoTip, productTour, drawerStack, onboardingSteps, shareSheet],
      "components",
    ),
  },
  {
    title: "Feedback",
    items: withRegistry(
      [alert, banner, progress, skeleton, spinner, stepper, checklist, emptyState, statusDot, usageMeter, cookieBanner, pullToRefresh, dotLoader, emptyPicture, feedbackButton, shapeLoader, skeletonReveal, toastStack, undoToast],
      "components",
    ),
  },
];
export const blockGroups = [
  {
    title: "Website",
    items: withRegistry(
      [siteHeader, hero, logos, features, testimonials, pricing, faq, cta, contact, footer, comparisonTable, logoMarquee, manifesto, scrollShowcase, statsBand, storyStage, team, siteHeaderLarge, featureIntro, newsletter, layerView],
      "blocks",
    ),
  },
  {
    title: "App",
    items: withRegistry(
      [sidebar, appSidebar, pageHeader, topBar, activityFeed, bulkActions, importWizard, notificationCenter, onboardingChecklist, stepForm, supportWidget, comments, connectApps, docsSidebar, feedbackBoard, fileBrowser, layoutSwitch, mailSidebar, meetingFinder, onboardingSurvey, referralCard],
      "blocks",
    ),
  },
  {
    title: "Account",
    items: withRegistry(
      [login, signUp, oneTimeCode, emailLinkLogin, invitePeople, loginSplit, members, notificationSettings, profilePage, roles, securitySettings, settingsSearch, twoFactorSetup],
      "blocks",
    ),
  },
  {
    title: "AI",
    items: withRegistry(
      [aiChat, aiSidePanel, agentRun, agentConsole, agentTasks, aiSearch, aiWriter, approvalQueue, modelCompare, modelRace, enrichColumn, agentSchedules, agentTeam, callSummary, documentReader, insightCard, knowledgeBase, promptEditor, testResults, toolServers, aiCommand, askYourData, imageGeneration, redaction, voiceMode, costCalculator, providerKeys, ticketRouter, trainingRun, workflowBuilder],
      "blocks",
    ),
  },
  {
    title: "Billing and shop",
    items: withRegistry(
      [billingOverview, cancelPlan, checkout, booking, orderTracking, planComparison, usageBilling, productList, productPage, seatManager, trialBanner, upgradePrompt, orderSummary, pricingCalculator, productViewer, seatMap, spendAlert, wallet],
      "blocks",
    ),
  },
  {
    title: "Numbers",
    items: withRegistry(
      [metricExplorer, revenueChanges, accountHealth, budgetReport, goals, pivotTable, retention, smallCharts, chartReplay, leadList, regionMap, revenueExplorer, journeyFlow],
      "blocks",
    ),
  },
  {
    title: "Developer",
    items: withRegistry(
      [apiKeys, alertRules, changelog, domainSetup, envVariables, uptimeStatus, webhooks, codeReview, releaseChecklist, webhookTester, traceViewer],
      "blocks",
    ),
  },
];

export const components = componentGroups.flatMap((group) => group.items);
export const blocks = blockGroups.flatMap((group) => group.items);
export const screens = withRegistry([landingPage, dashboard, kanban, projectBoard, roadmap, conversation, docsSite, helpCenter, supportInbox, contacts, directory, monthCalendar, weekCalendar, analytics, invoices, products, trading], "screens");

export type Item = (typeof components)[number];
