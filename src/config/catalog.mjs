// How categories are grouped on the Categories page, which lucide icon stands for each, and the spotlight list.
// Plain .mjs so both the site and the build scripts can read it.
export const GROUPS = [
  { slug: "page-sections", name: "Page sections", categories: ["Heroes", "Features", "Bento Grids", "How It Works", "Integrations", "CTAs", "Pricing", "Testimonials", "Logo Clouds", "Stats", "FAQs", "Team", "About", "Contact", "Newsletter", "Blog", "Footers", "Timelines", "Pages", "Error Pages"] },
  { slug: "navigation", name: "Navigation", categories: ["Navigation", "Sidebars", "Menus", "Docks", "Tabs", "Command Palettes", "Paginations", "Steppers"] },
  { slug: "elements", name: "Elements", categories: ["Buttons", "Cards", "Badges", "Avatars", "Accordions", "Dialogs", "Drawers", "Tooltips", "Alerts", "Notifications", "Loaders", "Carousels", "Toggles", "Links & Icons", "Empty States", "Utilities", "Folders", "Comparisons"] },
  { slug: "forms-and-inputs", name: "Forms and inputs", categories: ["Inputs", "Forms", "Selects", "Checkboxes", "Radio Groups", "Sliders", "Ratings", "Date Pickers", "File Uploads", "Sign In", "Editors"] },
  { slug: "app-screens-and-data", name: "App screens and data", categories: ["Dashboards", "Charts", "Tables", "Kanban", "App Pages", "App Screens", "AI Chats", "E-commerce", "Media Players", "Maps", "Clocks", "Code Blocks", "Mockups", "Industry Blocks", "Widgets", "Developer Tools", "File Trees", "Lists"] },
  { slug: "media-text-and-motion", name: "Media, text and motion", categories: ["Galleries", "Texts", "Counters", "Backgrounds", "Shaders", "3D", "Borders", "Scroll Animations", "Marquees", "Cursor Effects", "Image Effects", "SVG Animations", "Particles", "Games", "Effects"] },
];
// A category that is not listed above lands here, so new ones from a later import still show up.
export const FALLBACK_GROUP = "elements";

export const ICONS = {
  Heroes: "PanelTop", Features: "LayoutGrid", "Bento Grids": "LayoutDashboard", "How It Works": "ListOrdered", Integrations: "Blocks", CTAs: "MousePointerClick", Pricing: "BadgeDollarSign", Testimonials: "Quote", "Logo Clouds": "Shapes", Stats: "Percent", FAQs: "CircleQuestionMark", Team: "Users", About: "Info", Contact: "Mail", Newsletter: "Newspaper", Blog: "BookOpen", Footers: "PanelBottom", Timelines: "GitCommitVertical", Pages: "FileText", "Error Pages": "TriangleAlert",
  Navigation: "Menu", Sidebars: "PanelLeft", Menus: "SquareMenu", Docks: "Dock", Tabs: "AppWindow", "Command Palettes": "Command", Paginations: "Ellipsis", Steppers: "Footprints",
  Buttons: "RectangleHorizontal", Cards: "CreditCard", Badges: "Badge", Avatars: "CircleUser", Accordions: "ChevronsUpDown", Dialogs: "MessageSquare", Drawers: "PanelBottomOpen", Tooltips: "MessageCircle", Alerts: "CircleAlert", Notifications: "Bell", Loaders: "LoaderCircle", Carousels: "GalleryHorizontal", Toggles: "ToggleRight", "Links & Icons": "Link", "Empty States": "Inbox", Utilities: "Wrench", Folders: "Folder", Comparisons: "Columns2",
  Inputs: "TextCursorInput", Forms: "ClipboardList", Selects: "ChevronsUpDown", Checkboxes: "SquareCheck", "Radio Groups": "CircleDot", Sliders: "SlidersHorizontal", Ratings: "Star", "Date Pickers": "Calendar", "File Uploads": "Upload", "Sign In": "LogIn", Editors: "PenLine",
  Dashboards: "ChartColumn", Charts: "ChartPie", Tables: "Table", Kanban: "Kanban", "App Pages": "AppWindow", "App Screens": "Smartphone", "AI Chats": "BotMessageSquare", "E-commerce": "ShoppingBag", "Media Players": "CirclePlay", Maps: "Map", Clocks: "Clock", "Code Blocks": "Code", Mockups: "Laptop", "Industry Blocks": "Building2", Widgets: "LayoutPanelTop", "Developer Tools": "Terminal", "File Trees": "FolderTree", Lists: "List",
  Galleries: "Images", Texts: "Type", Counters: "Hash", Backgrounds: "Grip", Shaders: "Blend", "3D": "Box", Borders: "SquareDashed", "Scroll Animations": "Mouse", Marquees: "MoveHorizontal", "Cursor Effects": "MousePointer2", "Image Effects": "Image", "SVG Animations": "Spline", Particles: "Sparkles", Games: "Gamepad2", Effects: "WandSparkles",
};

// The spotlight folder on Home: 6 components, and the short name on each one's tab.
export const SPOTLIGHT = ["exploded-layers-landing", "fernly-project-dashboard", "paper-theatre-parallax", "kinetic-marquee-hero", "travel-dashboard", "blueprint-hero"];
export const SPOTLIGHT_TABS = { "exploded-layers-landing": "Exploded layers", "fernly-project-dashboard": "Fernly", "paper-theatre-parallax": "Paper theatre", "kinetic-marquee-hero": "Kinetic marquee", "travel-dashboard": "Travel", "blueprint-hero": "Blueprint" };
