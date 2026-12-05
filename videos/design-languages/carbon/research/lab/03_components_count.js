// 稳定构件清单与计数。名单抄自 Carbon「Components」页的 Stable 列表（Last updated Aug 18, 2026）：
// https://www.carbondesignsystem.com/components/overview/
// 用法：node research/lab/03_components_count.js
const STABLE = ['Accordion', 'AI label', 'Breadcrumb', 'Button', 'Checkbox', 'Code snippet', 'Contained list', 'Content switcher', 'Data table', 'Date picker', 'Dropdown', 'File uploader', 'Form', 'Inline loading', 'Link', 'List', 'Loading', 'Menu', 'Menu buttons', 'Modal', 'Multiselect', 'Notification', 'Number input', 'Pagination', 'Popover', 'Progress bar', 'Progress indicator', 'Radio button', 'Search', 'Select', 'Slider', 'Structured list', 'Tabs', 'Tag', 'Text input', 'Tile', 'Toggle', 'Toggletip', 'Tooltip', 'Tree view', 'UI shell'];
for (const n of STABLE) console.log(n);
console.log('stable=' + STABLE.length);
