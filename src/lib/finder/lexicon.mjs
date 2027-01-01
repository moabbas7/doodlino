// The chat finder's plain-English dictionary. One file, read by the build (to tag every component)
// and by the browser (to understand what people type). Plain .mjs so both can import it.
//
// Every entry:  id      a short tag stored on components
//               label   how Doodlino says it back ("You want something for <label>")
//               a       what a matching component is, for the 1-line reason ("A pricing section")
//               cats    categories that are exactly this (strength 3)
//               cats2   categories that are close (strength 2)
//               tags    component tags that mean this (strength 2)
//               words   words in the name or description that hint at this (strength 1)
//               say     what people type. Lower case, no punctuation. Typos are handled elsewhere.

const l = (s) => s.split("|").map((x) => x.trim()).filter(Boolean);

/** @typedef {{ id: string, label: string, a?: string, cats?: string[], cats2?: string[], tags?: string[], words?: string[], say: string[] }} Entry */

/** What a component is for. @type {Entry[]} */
export const USES = [
  { id: "hero", label: "a hero for the top of a page", a: "A hero for the top of a page", cats: ["Heroes"], tags: l("hero"), say: l("hero|heroes|hero section|top of the page|top of my page|top section|first thing people see|above the fold|big intro|intro section|welcome section|opening section|header section|splash") },
  { id: "menu", label: "a site menu", a: "A site menu", cats: ["Navigation"], cats2: ["Sidebars", "Docks"], tags: l("navbar|navigation|header|mobile-menu"), say: l("menu|menus|nav|navbar|nav bar|navigation|navigation bar|sticky header|sticky menu|top bar|topbar|site menu|main menu|header|links at the top|menu bar|mobile menu|hamburger menu|hamburger") },
  { id: "sidebar", label: "a sidebar", a: "A sidebar", cats: ["Sidebars"], tags: l("sidebar"), say: l("sidebar|sidebars|side bar|side menu|side nav|side navigation|left menu") },
  { id: "dropdown", label: "a dropdown menu", a: "A dropdown menu", cats: ["Menus"], tags: l("dropdown|popover|submenu"), say: l("dropdown|dropdowns|drop down|dropdown menu|context menu|right click menu|popover|action menu") },
  { id: "dock", label: "a dock or toolbar", a: "A dock", cats: ["Docks"], tags: l("dock|toolbar"), say: l("dock|docks|toolbar|tool bar|app bar|icon bar|mac dock") },
  { id: "tabs", label: "tabs", a: "A set of tabs", cats: ["Tabs"], tags: l("tabs|segmented"), say: l("tabs|tab|tab bar|segmented control|tabbed") },
  { id: "command", label: "a command palette", a: "A command palette", cats: ["Command Palettes"], tags: l("command|cmdk|palette|launcher"), say: l("command palette|command menu|cmd k|cmdk|command bar|quick actions|spotlight search|launcher") },
  { id: "search", label: "a search box", a: "A search box", tags: l("search|combobox|autocomplete"), say: l("search|search box|search bar|search field|searching|find things|lookup|autocomplete") },
  { id: "pagination", label: "page numbers", a: "Page-by-page navigation", tags: l("pagination|breadcrumb|pages"), say: l("pagination|page numbers|next page|previous and next|breadcrumb|breadcrumbs|paging") },
  { id: "steps", label: "step-by-step progress", a: "A step-by-step flow", cats: ["Steppers", "How It Works"], tags: l("stepper|steps|wizard|process|multistep|how-it-works"), say: l("steps|step|stepper|wizard|step by step|how it works|process|multi step|multistep|walkthrough|progress steps|how to order|how we work") },
  { id: "onboarding", label: "a welcome for new people", a: "An onboarding screen", cats: ["App Pages"], tags: l("onboarding|setup|checklist"), say: l("onboarding|welcome screen|getting started|get started flow|setup|set up screen|first time|welcome flow|checklist") },
  { id: "features", label: "a section about what you offer", a: "A features section", cats: ["Features", "Bento Grids"], tags: l("features|feature|bento"), say: l("features|feature|what we offer|what i offer|what it does|what we do|benefits|services|selling points|bento|feature grid|feature list|why us|why choose us|our services|what you get") },
  { id: "prices", label: "a way to show prices", a: "A pricing section", cats: ["Pricing"], tags: l("pricing|plans|plan|billing"), words: l("price|prices|pricing"), say: l("price|prices|pricing|price list|pricing table|pricing page|plans|plan|cost|costs|how much|how much it costs|what it costs|subscription|subscriptions|tiers|packages|rates|fees|membership|memberships|price tags|charge|what i charge") },
  { id: "reviews", label: "reviews from customers", a: "A reviews section", cats: ["Testimonials"], cats2: ["Ratings"], tags: l("testimonials|reviews|review|quotes|social-proof"), say: l("reviews|review|testimonials|testimonial|what people say|what people say about us|what customers say about us|what clients say about us|what people think|say about us|saying about us|think of us|what others say|what customers say|what clients say|happy customers|customer quotes|quotes|kind words|social proof|wall of love|client stories|customer stories|customer feedback|people love us|recommendations") },
  { id: "rating", label: "ratings and feedback", a: "A rating or feedback widget", cats: ["Ratings"], tags: l("rating|stars|feedback|survey|emoji"), say: l("rating|ratings|star rating|stars|rate us|rate it|feedback|feedback form|survey|thumbs up|score") },
  { id: "logos", label: "logos of who you work with", a: "A logo strip", cats: ["Logo Clouds"], tags: l("logos|clients|partners"), say: l("logos|logo wall|logo cloud|client logos|brands we work with|trusted by|partners|as seen in|clients|sponsors|brands") },
  { id: "stats", label: "big numbers", a: "A numbers section", cats: ["Stats", "Counters"], tags: l("stats|stat|metrics|kpi|numbers|number|counter|odometer"), say: l("stats|statistics|numbers|big numbers|metrics|kpi|kpis|counter|counters|count up|figures|achievements|our numbers|by the numbers|number counter") },
  { id: "faq", label: "questions and answers", a: "A questions-and-answers section", cats: ["FAQs"], tags: l("faq|questions|help"), say: l("faq|faqs|questions and answers|common questions|frequently asked|frequently asked questions|questions|q and a|qa|help section|answers") },
  { id: "accordion", label: "fold-out sections", a: "A fold-out accordion", cats: ["Accordions"], tags: l("accordion|collapsible|disclosure|collapse"), say: l("accordion|accordions|collapsible|expand and collapse|fold out|foldout|show and hide|expandable") },
  { id: "team", label: "a team section", a: "A team section", cats: ["Team"], tags: l("team|people|portraits"), say: l("team|our team|my team|meet the team|staff|members|employees|crew|the people behind") },
  { id: "about", label: "a section that tells your story", a: "An about section", cats: ["About"], tags: l("about|company|story"), say: l("about|about us|about me|about page|our story|my story|who we are|who i am|company story|bio|introduce myself|introduce us") },
  { id: "contact", label: "a way to get in touch", a: "A contact form", cats: ["Contact"], tags: l("contact"), words: l("contact"), say: l("contact|contacts|contact form|contact us|contact me|contact page|get in touch|reach us|reach me|reach out|message us|message me|send a message|send me a message|enquiry|enquiries|inquiry|inquiries|email us|email me|talk to us|write to us|drop a line|drop me a line|hit me up|hmu|ask a question|call us") },
  { id: "form", label: "a form", a: "A form", cats: ["Forms"], cats2: ["Contact", "Sign In", "Newsletter"], tags: l("form|validation"), say: l("form|forms|fill in|fill out|fields|form fields|questionnaire|application form|booking form|order form") },
  { id: "input", label: "text boxes", a: "A text input", cats: ["Inputs"], tags: l("input|textarea|text-field"), say: l("input|inputs|text box|text boxes|textbox|text field|text fields|textarea|text area|input field|input fields|typing box") },
  { id: "newsletter", label: "an email sign-up", a: "An email sign-up", cats: ["Newsletter"], tags: l("newsletter|waitlist|email"), say: l("newsletter|newsletters|sign up for newsletter|sign up to newsletter|newsletter sign up|newsletter signup|join newsletter|join mailing list|sign up for news|sign up for emails|leave their email|leave email|mailing list|subscribe|subscribe box|email list|email signup|email sign up|waitlist|wait list|waiting list|join the list|collect emails|sign up for updates|early access|notify me|coming soon") },
  { id: "signin", label: "a sign-in screen", a: "A sign-in screen", cats: ["Sign In"], tags: l("login|auth|sign-in|signup|passkey|password|otp|verification"), say: l("sign in|signin|sign in page|login|log in|logon|login page|login screen|login form|sign up|signup|sign up page|register|registration|account|password|auth|authentication|create account|create an account|members area|otp|verification code|two factor") },
  { id: "blog", label: "blog posts", a: "A blog section", cats: ["Blog"], tags: l("blog|articles|posts"), say: l("blog|blogs|blog posts|articles|article|posts|news|latest news|journal|stories|my writing|article list") },
  { id: "footer", label: "a footer", a: "A footer", cats: ["Footers"], tags: l("footer"), say: l("footer|footers|bottom of the page|bottom of my page|bottom of page|page bottom|end of the page") },
  { id: "cta", label: "a call to action", a: "A call-to-action block", cats: ["CTAs"], tags: l("cta|conversion"), say: l("cta|ctas|call to action|sign up banner|get started banner|promo|promo banner|promotion|banner|book now|buy now|get people to sign up|get people to click") },
  { id: "timeline", label: "a timeline", a: "A timeline", cats: ["Timelines"], tags: l("timeline|roadmap|history|changelog|milestones|gantt"), say: l("timeline|timelines|roadmap|history|changelog|release notes|milestones|our journey|company history|over the years|whats new") },
  { id: "integrations", label: "a section about what it connects with", a: "An integrations section", cats: ["Integrations"], tags: l("integrations"), say: l("integrations|integration|works with|connects with|apps we connect|plugins|tools we support|connected apps") },
  { id: "page", label: "a ready-made page", a: "A complete page", cats: ["Pages"], tags: l("page|template|landing"), say: l("template|templates|full page|page template|ready made page|complete page|one pager|landing page|landing") },
  { id: "error", label: "an error page", a: "An error page", cats: ["Error Pages"], tags: l("404|error|not-found"), say: l("404|404 page|error page|not found|page not found|broken link|lost page|oops page") },
  { id: "dashboard", label: "a dashboard", a: "A dashboard", cats: ["Dashboards"], tags: l("dashboard|admin|crm"), say: l("dashboard|dashboards|dash board|admin panel|admin|admin area|back office|control panel|crm|management screen|overview screen|reporting") },
  { id: "charts", label: "charts", a: "A chart", cats: ["Charts"], tags: l("chart|charts|analytics|sparkline|donut|histogram|gantt|line-chart|area-chart|bar|kpi"), words: l("chart|charts|graph"), say: l("chart|charts|graph|graphs|pie chart|bar chart|line chart|area chart|donut|data visualisation|data visualization|dataviz|data viz|plots|analytics|show data|show my data|sales figures|trends") },
  { id: "table", label: "a table of data", a: "A data table", cats: ["Tables"], tags: l("table|sorting|sortable|invoices|filtering"), say: l("table|tables|data table|spreadsheet|data grid|datagrid|rows and columns|list of orders|invoices|sortable table") },
  { id: "kanban", label: "tasks and boards", a: "A task board", cats: ["Kanban"], tags: l("kanban|tasks|todo"), say: l("kanban|task board|trello|to do|todo|to do list|todo list|tasks|task list|project board|sprint board") },
  { id: "list", label: "a list you can reorder", a: "A sortable list", cats: ["Lists"], tags: l("list|reorder|drag-and-drop"), say: l("list|lists|sortable list|reorder|drag and drop|drag to reorder|ranking|ranked list") },
  { id: "chat", label: "an AI chat", a: "A chat screen", cats: ["AI Chats"], tags: l("chat|ai|prompt|assistant|voice|agent"), say: l("chat|chatbot|chat bot|chat box|chat window|ai chat|ai|assistant|prompt box|prompt|ask ai|messages|messaging|gpt|chatgpt|bot|voice assistant|ai assistant") },
  { id: "shopping", label: "things for selling", a: "A shopping block", cats: ["E-commerce"], tags: l("ecommerce|shop|product|checkout|cart|payment"), say: l("product|products|product card|product page|checkout|check out page|cart|basket|shopping cart|payment|pay|credit card|card payment|add to cart|buy|order page") },
  { id: "media", label: "a video or music player", a: "A media player", cats: ["Media Players"], tags: l("video|audio|player|music|playlist"), say: l("video|videos|video player|music player|audio|audio player|music|podcast|player|playlist|play a song|watch a video") },
  { id: "map", label: "a map", a: "A map", cats: ["Maps"], tags: l("map|globe|location|locations|world|address"), say: l("map|maps|location|locations|where we are|where to find us|find us|globe|world map|directions|our offices|store locator|address") },
  { id: "clock", label: "clocks and countdowns", a: "A clock or countdown", cats: ["Clocks"], tags: l("clock|countdown|timer"), say: l("clock|clocks|countdown|count down|timer|launch date|time left|stopwatch|time zones|days until") },
  { id: "code", label: "a code block", a: "A code block", cats: ["Code Blocks", "Developer Tools", "File Trees"], tags: l("code|developer|json|api|syntax-highlighting|file-tree|explorer"), say: l("code|code block|code blocks|code snippet|snippet|snippets|dev tools|file tree|file explorer|json|terminal|syntax highlighting") },
  { id: "calendar", label: "dates and bookings", a: "A calendar", cats: ["Date Pickers"], tags: l("calendar|date|date-picker|booking|scheduler|events|meeting"), say: l("calendar|calendars|date picker|datepicker|dates|pick a date|booking|bookings|book a table|book a call|book online|appointment|appointments|reservation|reservations|schedule|scheduling|book a room|book") },
  { id: "upload", label: "a file uploader", a: "A file uploader", cats: ["File Uploads"], tags: l("upload|dropzone"), say: l("upload|uploads|uploader|file upload|upload files|upload photos|upload a file|dropzone|drop zone|attach files|attachments") },
  { id: "notification", label: "little messages and alerts", a: "A notification", cats: ["Notifications"], cats2: ["Alerts"], tags: l("notification|notifications|toast|alert|alerts|snackbar|callout|bell"), say: l("notification|notifications|toast|toasts|alert|alerts|pop up message|snackbar|little message|success message|error message|bell|callout|warning|notice") },
  { id: "cookies", label: "a cookie notice", a: "A cookie notice", tags: l("cookies|cookie|consent|gdpr|privacy"), say: l("cookie|cookies|cookie banner|cookie notice|cookie popup|cookie consent|consent|gdpr|privacy notice") },
  { id: "dialog", label: "a pop-up window", a: "A pop-up dialog", cats: ["Dialogs"], tags: l("dialog|modal|popup|overlay"), say: l("dialog|dialogs|modal|modals|popup|popups|pop up|pop up window|confirm box|confirmation|are you sure") },
  { id: "drawer", label: "a slide-out panel", a: "A slide-out drawer", cats: ["Drawers"], tags: l("drawer|sheet|bottom-sheet"), say: l("drawer|drawers|side panel|slide out|slide out panel|slide in panel|bottom sheet|sheet") },
  { id: "tooltip", label: "little hints", a: "A tooltip", cats: ["Tooltips"], tags: l("tooltip|hint"), say: l("tooltip|tooltips|tool tip|hint|hints|hover text|info bubble|help text") },
  { id: "loader", label: "loading states", a: "A loader", cats: ["Loaders"], tags: l("loader|loading|spinner|skeleton"), say: l("loader|loaders|loading|spinner|spinners|loading screen|loading animation|skeleton|please wait|progress bar|preloader|loading state") },
  { id: "toggle", label: "a switch", a: "A switch", cats: ["Toggles"], tags: l("toggle|switch|theme|dark-mode|theme-toggle"), say: l("toggle|toggles|switch|switches|on off|on off switch|dark mode switch|dark mode toggle|dark mode button|theme switch|theme toggle|theme switcher|light and dark switch|night mode switch") },
  { id: "carousel", label: "a slideshow", a: "A carousel", cats: ["Carousels"], tags: l("carousel|slideshow|swipe"), say: l("carousel|carousels|slideshow|slide show|image slider|photo slider|slides|swipe through|sliding pictures|rotating images") },
  { id: "slider", label: "a slider", a: "A slider", cats: ["Sliders"], tags: l("slider|range"), say: l("slider|sliders|range slider|volume slider|price range|price slider|range") },
  { id: "gallery", label: "a way to show photos", a: "A photo gallery", cats: ["Galleries"], tags: l("gallery|photos|images|lightbox|photography"), say: l("gallery|galleries|photos|photo|pictures|picture|images|photo grid|image grid|show my photos|show my pictures|pics|photo wall|lightbox|album|photo gallery|image gallery") },
  { id: "button", label: "buttons", a: "A button", cats: ["Buttons"], tags: l("button"), say: l("button|buttons|btn|btns|click me|clickable") },
  { id: "card", label: "cards", a: "A card", cats: ["Cards"], tags: l("card|cards"), say: l("card|cards|tiles|tile|content cards|info cards|boxes") },
  { id: "badge", label: "badges and labels", a: "A badge", cats: ["Badges"], tags: l("badge|chip|pill|status|tags|chips"), say: l("badge|badges|chip|chips|pill|pills|label|labels|tag|tags|status dot|status label") },
  { id: "avatar", label: "profile pictures", a: "An avatar", cats: ["Avatars"], tags: l("avatar|avatars|profile|user|initials"), say: l("avatar|avatars|profile picture|profile pictures|profile pic|user photo|user icon|user picture|profile") },
  { id: "select", label: "a pick-from-a-list box", a: "A select box", cats: ["Selects"], tags: l("select|combobox|listbox"), say: l("select|selects|select box|picker|pick from a list|combobox|choose an option|option list|choose from a list") },
  { id: "checkbox", label: "tick boxes and choices", a: "A tick box or choice", cats: ["Checkboxes", "Radio Groups"], tags: l("checkbox|radio|check|choice"), say: l("checkbox|checkboxes|check box|tick box|tick boxes|tickbox|radio|radio buttons|radio button|multiple choice") },
  { id: "colour-picker", label: "a colour picker", a: "A colour picker", cats: ["Editors"], tags: l("color-picker|colour|color|hex|oklch|swatches"), say: l("colour picker|color picker|pick a colour|pick a color|swatches|colour palette|color palette|palette picker|hex picker") },
  { id: "text", label: "eye-catching text", a: "A text effect", cats: ["Texts"], tags: l("text|typography|headline|heading|typewriter|words"), say: l("text|text effect|text effects|text animation|animated text|types itself|typing text|typed out|headline|headlines|heading|headings|title|typography|typewriter|typing effect|fancy text|animated headline|moving words|lettering|words") },
  { id: "background", label: "a background", a: "A background", cats: ["Backgrounds", "Shaders", "Particles"], tags: l("background|shader|particles|aurora"), say: l("background|backgrounds|backdrop|wallpaper|behind my content|animated background|shader|shaders|particles|aurora|sparkles|snow|stars") },
  { id: "3d", label: "3D things", a: "A 3D piece", cats: ["3D"], tags: l("3d|three|globe|perspective|isometric|tilt"), say: l("3d|three d|three dimensional|threejs|three js|3 d|webgl|in 3d") },
  { id: "border", label: "glowing borders", a: "A glowing border", cats: ["Borders"], tags: l("border|beam|glow|spotlight|shimmer"), say: l("border|borders|glow|glowing|glowing border|outline|spotlight|shine|shimmer|shiny|beam") },
  { id: "scroll", label: "scroll effects", a: "A scroll effect", cats: ["Scroll Animations"], tags: l("scroll|parallax|sticky"), say: l("scroll animation|scroll animations|scroll effect|scroll effects|parallax|when you scroll|on scroll|as you scroll|scrolling|scrollytelling|scroll reveal") },
  { id: "marquee", label: "a moving strip", a: "A moving strip", cats: ["Marquees"], tags: l("marquee|ticker|loop"), say: l("marquee|marquees|ticker|scrolling text|moving strip|running text|news ticker|logo strip|moving banner|endless strip") },
  { id: "cursor", label: "mouse effects", a: "A mouse effect", cats: ["Cursor Effects"], tags: l("cursor|pointer|magnetic|trail"), say: l("cursor|cursors|mouse effect|mouse effects|cursor effect|follows the mouse|follow the mouse|mouse trail|pointer|hover effect|hover effects|hover") },
  { id: "compare", label: "a before and after", a: "A before-and-after", cats: ["Comparisons", "Image Effects"], tags: l("comparison|before-after|compare"), say: l("before and after|before after|compare images|image comparison|compare|comparison|side by side|image effect|image effects") },
  { id: "effects", label: "eye candy", a: "An animated effect", cats: ["SVG Animations", "Effects"], tags: l("svg|animation|animated|morph"), say: l("animation|animations|effects|effect|eye candy|wow effect|svg|svg animation|cool effect|special effects|something cool|wow factor") },
  { id: "game", label: "a little game", a: "A little game", tags: l("game|puzzle"), say: l("game|games|puzzle|mini game|minigame|playable|something to play") },
  { id: "empty", label: "empty screens", a: "An empty state", cats: ["Empty States"], tags: l("empty-state|placeholder|zero-data"), say: l("empty state|empty states|nothing here|no results|no data|placeholder|blank screen|empty page|empty screen") },
  { id: "folder", label: "folders and files", a: "A folder", cats: ["Folders"], tags: l("folder|folders|files|documents"), say: l("folder|folders|files|file cards|documents") },
  { id: "mockup", label: "a device mockup", a: "A device mockup", cats: ["Mockups"], words: l("phone|mockup"), say: l("mockup|mockups|phone mockup|device frame|app preview|phone frame|app screenshot") },
  { id: "social", label: "social media bits", a: "A social block", cats: ["App Screens"], tags: l("social|feed|post|like|share|stories"), say: l("social media|social|link in bio|social post|instagram|twitter|tweet|like button|share buttons|linktree|bio page|feed") },
  { id: "links", label: "links and icons", a: "A set of links", cats: ["Links & Icons"], tags: l("links|icons"), say: l("links|link|icons|icon|social links|icon links") },
  { id: "copy", label: "copy buttons and dividers", a: "A small helper", cats: ["Utilities"], tags: l("copy|clipboard|separator|divider"), say: l("copy button|copy to clipboard|clipboard|divider|dividers|separator") },
  { id: "widget", label: "small widgets", a: "A small widget", cats: ["Widgets"], tags: l("widget"), say: l("widget|widgets") },
];

/** What kind of site it suits. @type {Entry[]} */
export const PAGES = [
  { id: "restaurant", label: "a restaurant or food place", tags: l("restaurant|food"), words: l("restaurant|food|kitchen|drinks|burger|flavour"), say: l("restaurant|restaurants|cafe|coffee shop|bakery|wine bar|cocktail bar|pub|diner|pizzeria|pizza place|food truck|bistro|food|eatery|takeaway|take away|catering|pizza|burger|burgers|sushi|coffee|kebab|ice cream") },
  { id: "shop", label: "a shop", cats: ["E-commerce"], tags: l("ecommerce|shop|checkout|cart|fashion|payment"), words: l("shop|product|checkout|fashion"), say: l("shop|shops|store|stores|online shop|online store|ecommerce|e commerce|webshop|web shop|sell things|sell stuff|sell my stuff|sell|selling|boutique|merch|clothing|clothes|fashion|shopping") },
  { id: "portfolio", label: "a portfolio", tags: l("portfolio|photography|projects|case-study|creative"), words: l("portfolio|projects"), say: l("portfolio|portfolios|my work|show my work|showcase my work|show off my work|freelancer|freelance|designer|photographer|artist|personal site|personal website|my projects|cv|resume|creative|illustrator|architect") },
  { id: "saas", label: "a software product", tags: l("saas|landing|marketing|integrations|waitlist"), words: l("saas|product"), say: l("saas|startup|start up|software|software product|my app|product launch|tech company|platform|tool") },
  { id: "agency", label: "a business", tags: l("agency|services|company|clients"), words: l("agency|studio"), say: l("agency|studio|consultancy|consultant|consulting|marketing agency|design studio|firm|small business|law firm|lawyer|plumber|plumbing|electrician|builder|cleaning") },
  { id: "travel", label: "a travel site", tags: l("travel|rental|airport"), words: l("travel|destination|holiday|hotel|camping"), say: l("travel|hotel|hotels|holiday|holidays|vacation|tourism|trips|travel agency|airbnb|bed and breakfast|resort|tours|flights|camping|hostel") },
  { id: "blog", label: "a blog", cats: ["Blog"], tags: l("blog|articles|posts|magazine|editorial|author"), say: l("blog|magazine|news site|journal|writer|author|publication|newspaper") },
  { id: "property", label: "a property site", words: l("real-estate|estate|cabin"), say: l("real estate|realtor|property|properties|houses|homes|apartment|apartments|estate agent|housing|rentals") },
  { id: "wellness", label: "a health or fitness site", tags: l("fitness|health|wellness|calm"), say: l("gym|fitness|yoga|wellness|health|spa|personal trainer|clinic|doctor|dentist|meditation|therapy|therapist|salon|barber|hairdresser|beauty") },
  { id: "learning", label: "a school or course", tags: l("education|books|library|tutorial"), say: l("school|course|courses|education|teacher|university|students|learning|library|bookshop|book shop|tutoring|online course|classes") },
  { id: "money", label: "a finance site", tags: l("fintech|finance|banking|invoices|billing"), say: l("bank|banking|finance|fintech|crypto|investing|accounting|accountant|insurance|budget|money") },
  { id: "event", label: "an event", tags: l("event|events|ticket|launch"), say: l("event|events|conference|wedding|party|festival|concert|meetup|tickets|save the date|webinar") },
  { id: "app", label: "an app", tags: l("dashboard|admin|crm|kanban|tasks|ios|mobile|productivity"), say: l("app|apps|web app|webapp|internal tool|mobile app|admin tool|productivity app") },
  { id: "media", label: "a music or video site", tags: l("music|audio|video|playlist"), say: l("band|musician|podcast|record label|dj|film|movie|movies|youtube|streaming|youtuber") },
  { id: "developer", label: "a developer site", tags: l("developer|code|docs|api|github|json"), say: l("developer|developers|dev|open source|documentation|docs|api|developer tool|github|programmer|coding") },
];

/** The feeling. @type {Entry[]} */
export const MOODS = [
  { id: "playful", label: "playful", tags: l("confetti|emoji|mascot|game|puzzle|physics|gooey|illustration|celebration|sparkles|rainbow|handwriting|eyes|peel"), words: l("playful|fun|bounce|bounces|springy|squishes|squish|wobble|confetti|sticker|friendly|swing|swings"), say: l("playful|fun|funny|cute|quirky|friendly|cheerful|for kids|kids|bouncy|whimsical|silly|lively|cheeky|goofy|joyful|happy|less boring|not boring|less serious") },
  { id: "elegant", label: "elegant", tags: l("editorial|cinematic|museum|fashion|glossy"), words: l("elegant|cinematic|editorial|quiet|studio"), say: l("elegant|classy|luxury|luxurious|premium|fancy|sophisticated|posh|high end|refined|chic|stylish|sleek|expensive looking") },
  { id: "calm", label: "calm", tags: l("calm|wellness|ambient"), words: l("quiet|calm|slow|slowly|soft|softly|gentle|gently"), say: l("calm|quiet|soft|gentle|peaceful|relaxing|relaxed|zen|subtle|soothing|chill") },
  { id: "bold", label: "bold", tags: l("typography|marquee"), words: l("bold|giant|huge"), say: l("bold|loud|strong|striking|in your face|punchy|dramatic|brutalist|eye catching|stand out|flashy|big and bold") },
  { id: "techy", label: "techy", tags: l("ai|webgl|shader|neon|hacker|particles|developer|code|network|glsl"), words: l("glowing|neon|data"), say: l("techy|futuristic|sci fi|scifi|cyber|cyberpunk|hacker|tech|neon|high tech|space|spacey|matrix") },
  { id: "retro", label: "retro", tags: l("retro|paper|postcard|stamp|airport|handwriting|halftone|envelope|letter"), words: l("retro|old|paper|pen"), say: l("retro|vintage|old school|nostalgic|analog|paper|hand drawn|sketchy") },
  { id: "glass", label: "glassy", tags: l("glass|glassmorphism|liquid|refraction"), words: l("frosted|glass"), say: l("glass|glassy|frosted|glassmorphism|liquid glass|apple style|translucent|see through|frosted glass") },
  { id: "serious", label: "professional", say: l("professional|serious|corporate|business like|formal|trustworthy|b2b|grown up|more serious") },
];

/** Measured from the picture of each component. */
export const LOOKS = [
  { id: "bw", label: "black and white", say: l("black and white|black white|black n white|monochrome|mono|greyscale|grayscale|no colour|no color|without colour|without color|colourless|colorless|b w|bw|grey|gray|neutral|black and grey|black white and grey") },
  { id: "dark", label: "dark", say: l("dark|darker|dark mode|dark theme|dark themed|black|black background|dark background|night|moody|midnight|noir|goth|dark looking") },
  { id: "light", label: "light", say: l("light|lighter|brighter|bright|white|white background|light mode|light theme|airy|pale") },
  { id: "colourful", label: "colourful", say: l("colourful|colorful|lots of colour|lots of color|full of colour|full of color|colours|colors|vibrant|vivid|rainbow|bright colours|bright colors|pop of colour|pop of color|colour|color|saturated|funky|gradient|gradients") },
  { id: "minimal", label: "minimal", say: l("minimal|simpler|cleaner|minimalist|minimalistic|simple|clean|plain|basic|not too busy|nothing fancy|uncluttered|tidy|less is more|white space|lots of space|understated|bare|no frills|stripped back") },
];

export const COLOURS = [
  { id: "blue", say: l("blue|navy|azure") }, { id: "green", say: l("green|lime|emerald|forest") }, { id: "red", say: l("red|crimson") },
  { id: "pink", say: l("pink|magenta|rose") }, { id: "purple", say: l("purple|violet|lilac|indigo") }, { id: "orange", say: l("orange|amber") },
  { id: "yellow", say: l("yellow|gold|golden") }, { id: "teal", say: l("teal|turquoise|cyan|aqua") },
];

/** A whole website, part by part. */
export const SECTIONS = [
  { id: "menu", label: "Menu", cats: ["Navigation"] },
  { id: "hero", label: "Hero", cats: ["Heroes"] },
  { id: "features", label: "Features", cats: ["Features", "Bento Grids", "How It Works"] },
  { id: "prices", label: "Prices", cats: ["Pricing"] },
  { id: "contact", label: "Contact", cats: ["Contact"] },
  { id: "footer", label: "Footer", cats: ["Footers"] },
];

/** Slang and shorthand, tidied before anything else. [pattern, replacement] */
export const SLANG = [
  ["\\bb\\s*(?:&|and|n|\\/)\\s*w\\b", "black and white"], ["&", " and "], ["\\bwanna\\b", "want to"], ["\\bgonna\\b", "going to"], ["\\bgimme\\b", "give me"], ["\\blemme\\b", "let me"],
  ["\\bsmth\\b|\\bsth\\b|\\bsumthin\\b|\\bsomethin\\b", "something"], ["\\bsum\\b", "some"], ["\\bthats\\b", "that is"], ["\\bn\\b", "and"], ["\\bpls\\b|\\bplz\\b|\\bplease\\b", ""], ["\\bu\\b", "you"], ["\\bur\\b", "your"], ["\\bw\\/", "with "],
  ["\\bpix\\b", "pictures"], ["\\bpic\\b", "picture"], ["\\bppl\\b", "people"], ["\\binfo\\b", "information"], ["\\bcolor", "colour"], ["\\bgray", "grey"], ["\\bcentre", "center"],
  ["\\bkinda\\b|\\bsorta\\b|\\bsort of\\b|\\bkind of\\b", ""], ["\\bdunno\\b", ""], ["\\bidk\\b", ""], ["\\be-?commerce\\b", "ecommerce"], ["\\bsign-?in\\b", "sign in"], ["\\blog-?in\\b", "login"],
  ["\\bsign-?up\\b", "sign up"], ["\\b3-?d\\b", "3d"], ["\\bto-?do\\b", "todo"], ["\\bpop-?up", "popup"], ["\\bdrop-?down", "dropdown"], ["\\bcheck-?out\\b", "checkout"], ["\\bweb ?site", "website"],
  ["\\bnav-?bar", "navbar"], ["\\bside-?bar", "sidebar"], ["\\bdash-?board", "dashboard"], ["\\bcaf[eé]\\b", "cafe"], ["\\$+", " price "], ["\\bfaq'?s\\b", "faq"], ["\\bq ?(?:&|and|n) ?a\\b", "faq"],
  ["\\bslick\\b|\\bsnazzy\\b|\\bswanky\\b", "elegant"], ["\\bcool\\b|\\bsick\\b|\\bdope\\b|\\bfire\\b|\\blit\\b|\\bawesome\\b|\\bbadass\\b", "cool"], ["\\bemo\\b", "dark"], ["\\bcomfy\\b|\\bcozy\\b|\\bcosy\\b", "calm"],
];

/** Words that carry no meaning for the search. */
export const STOP = new Set(l("a|an|the|i|im|i'm|ive|me|my|mine|we|our|us|you|your|it|its|it's|is|are|am|be|been|was|do|does|did|can|could|would|should|will|shall|may|might|to|of|in|on|at|by|as|or|and|but|so|if|that|this|these|those|there|here|with|without|for|from|into|about|some|any|something|anything|thing|things|stuff|want|wants|wanted|need|needs|needed|like|looking|look|looks|find|show|shows|showing|give|get|got|make|making|made|build|building|create|creating|have|has|having|use|using|put|add|adding|let|help|please|thanks|thank|hi|hey|hello|yo|ok|okay|website|websites|site|sites|web|page|pages|section|sections|component|components|part|parts|element|elements|block|blocks|ui|design|designs|nice|good|great|best|cool|pretty|beautiful|lovely|really|very|quite|bit|little|lot|lots|more|most|less|just|only|also|too|maybe|kind|type|sort|where|what|which|who|how|when|why|them|they|their|one|ones|new|modern|own|up|out|off|over|all|whole|full|entire|every|each|other|another|than|then|now|not|no|yes|go|going|work|works|see|seen|people|person|customers|customer|visitors|visitor|users|clients|client|business|company|brand|project|idea|ideas|example|examples|option|options|way|feel|feels|feeling|vibe|vibes|style|styled|theme|themed|mode|version|display|displays|displaying|present|list|listing|tell|telling|say|says|around|across|inside|onto|should|must|able|let's|lets|try|trying|think|thinking|check|start|starting|started|different|else|similar|same|such|many|much|few|several|bunch|couple|piece|pieces|em|d|s|t|re|ll|ve|m|homepage|home|online|internet|digital|react|tailwind|css|html|code-free|free|place|somewhere|spot|area|itself|themselves|myself|yourself|can|leave|leaves|come|comes|goes|take|takes|bring|keep|keeps|want|wanting|needing|basically|actually|literally|totally|super|stuff|thingy|whatever|etc|e|g|eg|ie|vs|per|via|while|during|after|before|between|both|either|always|never|often|still|even|ever|again|soon|today|currently|kinda|sorta|gonna|wanna|gotta"));
// A few stop words are also things people ask for. The phrases above win when they match; these stay searchable.
for (const w of l("list|client|clients|business|company|project")) STOP.delete(w);
/** Kept as weak hints only: they never count against a match. */
export const SOFT = new Set(l("business|company|project|small|big|large|tiny|local|own|simple|easy|quick|fast|smooth|interactive|responsive|mobile|desktop|phone|animated|animation|section|landing"));
/** Tiny words skipped inside phrases, so "what my customers say" still reads as "what customers say". */
export const FILLER = new Set(l("a|an|the|my|our|your|their|his|her|some|any"));
