import type { IncomeCourse } from "../types";

/** The flagship pathway: Create Your First Digital Product. Twelve lessons, written in more depth than the others. */
export const DIGITAL_PRODUCTS: IncomeCourse = {
  slug: "digital-products",
  title: "Create Your First Digital Product",
  pathway: "Digital Products",
  number: 1,
  flagship: true,
  blurb: "Turn what you know into a guide, workbook or toolkit people can download.",
  description:
    "Learn how to find a real problem, check that people want help with it, and turn your knowledge into a PDF guide, ebook, workbook or checklist you can sell online.",
  tags: ["beginner", "low-cost", "digital", "creative", "flexible"],
  difficulty: "Beginner",
  startupCost: { low: 0, high: 60, assumes: "You already have a computer and use free design tools and a store with no monthly fee." },
  hours: 9,
  tint: "pink",
  tool: { label: "Bloom Product Lab", href: "/lab" },
  checklist: [
    "Write down three problems you could help someone solve",
    "Pick one target customer and describe her in two sentences",
    "Collect at least ten real questions or complaints about the problem",
    "Choose one product format: guide, workbook, checklist or toolkit",
    "Write a one-page outline with sections and worksheets",
    "Draft the content and read it out loud once",
    "Design a cover and a clean interior with one or two fonts",
    "Export a PDF and open it on a phone and a computer",
    "Work out your price and what you keep after fees",
    "Set up a store and add a refund policy",
    "Write a product page that names the problem and the result",
    "Plan two weeks of launch posts",
    "Ask your first buyers for feedback",
  ],
  tools: [
    { name: "Google Docs", use: "Writing and outlining your content", cost: "Free" },
    { name: "Canva", use: "Covers, page layouts and social graphics", cost: "Free plan available" },
    { name: "Payhip or Gumroad", use: "Selling and delivering digital downloads", cost: "Free plan available" },
    { name: "Google Forms", use: "Customer surveys and feedback", cost: "Free" },
    { name: "Answer-style question sites and forums", use: "Finding the questions people ask", cost: "Free" },
  ],
  project: {
    title: "Your first product, ready to sell",
    brief:
      "Plan, write and package one small digital product, such as a 10 to 20 page guide or a five-worksheet workbook, and prepare everything you need to list it.",
    deliverables: [
      "A one-paragraph description of the problem and who has it, with three pieces of evidence",
      "A finished outline and the full PDF",
      "A cover image and two preview images",
      "A price, with fees and costs worked out",
      "A product page draft and five launch posts",
    ],
  },
  nextStep: { label: "Launch Bloom Product Lab", href: "/lab" },
  lessons: [
    {
      slug: "business-model",
      title: "Understanding the digital product business model",
      minutes: 9,
      objectives: [
        "Explain what a digital product is and how it earns money",
        "Name the main kinds of digital products",
        "Know the real costs and limits, not only the upside",
      ],
      sections: [
        {
          heading: "What a digital product is",
          body: "A digital product is something useful that a customer downloads or opens online instead of receiving in the post. You create it once, and each new buyer receives a copy without you making it again.\n\nCommon formats are:\n- PDF guides and ebooks that explain how to do something\n- Workbooks with questions and spaces to write\n- Checklists and cheat sheets that save someone time\n- Planners, trackers and templates\n- Toolkits that bundle several of these together",
        },
        {
          heading: "How the money works",
          body: "You set a price, a store takes payment and delivers the file, and you keep what is left after the store's fee and the payment fee. Because there is no stock to buy or ship, the cost of each extra sale is small.\n\nThat does not mean the money is easy. The work moves to the front: finding the right problem, making something good, and getting it in front of people. Most products sell a few copies at first, and many need changes before they sell steadily.",
        },
        {
          heading: "Why people pay for information that exists for free",
          body: "Almost anything can be found online for free, so a buyer is not paying for facts. She is paying for time saved, a clear order of steps, and a format she can use straight away. A tired new mum does not want to read forty articles about sleep routines. A two-page checklist and a simple tracker might be exactly what she needs tonight.\n\nYour job is to organise, simplify and make the next step obvious.",
        },
        {
          heading: "The honest costs",
          body: "Expect to spend time more than money. A small guide can take ten to thirty hours to plan, write and design. Money costs are usually small: a store plan, perhaps a paid design tool, and any advertising you choose. You also need to think about tax on what you earn and any rules in your country for selling online.",
        },
      ],
      example: {
        title: "Maya's meal-planning kit",
        body: "Maya, a nurse who works shifts, kept a simple system for planning meals around long days. Friends asked for it so often that she turned it into a 12-page PDF with a weekly planner, a shopping list and ten batch-cook recipes. She did not invent meal planning. She packaged a system for one specific person: shift workers with little time.",
      },
      pansyTip: "Start smaller than you think. A focused 10-page guide that solves one problem well beats a 100-page ebook that tries to solve everything.",
      mistakes: [
        "Believing a product will sell just because it exists",
        "Making the product huge before checking anyone wants it",
        "Forgetting that the store and payment provider both take a fee",
      ],
      checks: [
        {
          q: "Why do people pay for a digital product when similar information is free online?",
          options: ["Because free information is always wrong", "Because it saves them time and gives a clear, usable format", "Because paid products are guaranteed to work", "Because search engines hide free information"],
          correct: 1,
          explanation: "Buyers pay for organisation, clarity and time saved, not for facts alone.",
        },
        {
          q: "Where does most of the work in a digital product business happen?",
          options: ["Shipping each order", "Restocking inventory", "Up front: research, creation and marketing", "Printing copies"],
          correct: 2,
          explanation: "There is no stock or shipping, so the effort is in finding the problem, making the product and reaching buyers.",
        },
      ],
      assignment: {
        title: "Spot products around you",
        prompt: "List three digital products you have bought, downloaded or seen. For each, write the problem it solves and who it is for.",
      },
    },
    {
      slug: "knowledge-and-skills",
      title: "Discovering your knowledge, skills and interests",
      minutes: 8,
      objectives: [
        "List the knowledge you already have from work, life and hobbies",
        "Tell the difference between what you know and what you can teach",
        "Pick topic areas worth exploring further",
      ],
      sections: [
        {
          heading: "You know more than you think",
          body: "Most women underrate what they know because it feels ordinary to them. But ordinary to you can be new to someone a few steps behind. You do not need to be the world's leading expert. You need to be clearly ahead of the person you are helping and honest about your experience.",
        },
        {
          heading: "Four places to look",
          body: "- Work: processes you run, software you know, problems you fix every week\n- Life experience: raising children, caring for a parent, moving country, managing a tight budget, planning a wedding\n- Hobbies: baking, gardening, sewing, fitness, crafts\n- Things friends ask you about: the questions people bring to you are a strong clue",
        },
        {
          heading: "Can you teach it?",
          body: "Knowing something is not the same as being able to explain it. Test each idea: could you write the steps down in order for a beginner? If yes, it is a candidate. Be careful with topics where wrong advice could harm someone, such as medical, legal or tax matters. Those need real qualifications or a very careful focus on general education and planning tools.",
        },
      ],
      example: {
        title: "Grace's surprising list",
        body: "Grace thought she had nothing to teach. Her list showed she had trained new staff at a bank for six years, organised her church's yearly event and cut her family's grocery bill by planning menus. Three topic areas came out of one evening's list: onboarding checklists for small teams, event planning for volunteers, and family meal budgets.",
      },
      pansyTip: "Ask two friends, \"What do you come to me for?\" Their answers are often better than your own list.",
      mistakes: [
        "Thinking you must be a certified expert to help anyone",
        "Choosing a topic only because it seems popular, with no knowledge or interest in it",
        "Giving advice in areas that need a licence, such as medical or legal advice",
      ],
      checks: [
        {
          q: "What level of knowledge do you need to help someone with a digital product?",
          options: ["You must be the top expert in the world", "Clearly ahead of the person you help, and honest about your experience", "None at all", "A university degree in the topic"],
          correct: 1,
          explanation: "Being a few steps ahead and honest about your experience is enough for many beginner topics.",
        },
        {
          q: "Which topic needs the most care before you create a product?",
          options: ["Organising a pantry", "A beginner's knitting pattern", "Treating a medical condition", "Planning a children's party"],
          correct: 2,
          explanation: "Medical, legal and tax topics can cause harm if they are wrong and often need qualifications.",
        },
      ],
      assignment: {
        title: "Your knowledge inventory",
        prompt: "Write at least five things for each area: work, life experience, hobbies and what friends ask you. Circle the three you would most enjoy teaching.",
      },
    },
    {
      slug: "finding-problems",
      title: "Finding problems people need help solving",
      minutes: 10,
      objectives: [
        "Turn a topic into specific problems",
        "Find real questions and frustrations people share",
        "Collect evidence honestly, without copying other people's words",
      ],
      sections: [
        {
          heading: "Topics do not sell, solutions do",
          body: "\"Budgeting\" is a topic. \"I get paid weekly and my bills are monthly, so I always run short before rent\" is a problem. Products sell when they solve a problem the buyer can feel. For each topic on your list, write the specific struggles a real person has with it.",
        },
        {
          heading: "Where to find real problems",
          body: "- Search engine suggestions: type the start of a question and note what appears\n- Question and answer sites and forums: read what people ask and which answers they thank\n- Reviews of existing books and products: look at the three-star reviews, which often say what was missing\n- Social media comments and groups you already belong to\n- Your own conversations with friends, clients or colleagues",
        },
        {
          heading: "Collect evidence the right way",
          body: "Keep a simple research sheet with three columns: the problem in your own words, where you saw it, and the date. Summarise what people say rather than copying whole posts or reviews, and never publish someone's words or name without permission. You are looking for patterns: the same frustration showing up again and again from different people.",
        },
        {
          heading: "Signs of a good problem",
          body: "- It comes up often\n- People describe it with emotion, such as stress, embarrassment or exhaustion\n- It has a clear before and after\n- People are already spending time or money trying to fix it",
        },
      ],
      example: {
        title: "From topic to problem",
        body: "Topic: home organisation. Problems found in a week of research: \"My small flat has no storage and I'm embarrassed when people visit\", \"I declutter and it's messy again in two weeks\", and \"I don't know where to start with a whole house\". The last one appeared most often, so it became the focus: a room-by-room starter plan for overwhelmed beginners.",
      },
      pansyTip: "Write problems the way a customer would say them out loud. You'll reuse those exact phrases in your product page later.",
      mistakes: [
        "Stopping at a broad topic instead of a specific problem",
        "Counting one loud post as proof of demand",
        "Copying people's posts or reviews into your product or marketing",
      ],
      checks: [
        {
          q: "Which of these is a problem rather than a topic?",
          options: ["Fitness", "Meal planning", "\"I work nights and can't find time to cook healthy meals\"", "Parenting"],
          correct: 2,
          explanation: "A problem is specific and describes a real struggle someone feels.",
        },
        {
          q: "What is the right way to record what people say during research?",
          options: ["Copy whole reviews into your product", "Summarise in your own words with the source and date", "Screenshot names and post them", "Don't record anything"],
          correct: 1,
          explanation: "Summaries with source and date give you evidence without copying or exposing anyone.",
        },
      ],
      assignment: {
        title: "Your problem sheet",
        prompt: "For one topic, collect ten problems from at least three different places. Note each in your own words with where you found it and the date.",
      },
    },
    {
      slug: "niche-and-customer",
      title: "Choosing a niche and target customer",
      minutes: 8,
      objectives: [
        "Narrow a topic into a niche",
        "Describe one target customer clearly",
        "Avoid niches that are too broad or too tiny",
      ],
      sections: [
        {
          heading: "What a niche is",
          body: "A niche is a topic plus a specific group of people. \"Budgeting\" is crowded and vague. \"Budgeting for single mums with irregular income\" is a niche. The narrower focus makes it easier to write something truly useful and easier for the right person to recognise it is for her.",
        },
        {
          heading: "Describe your customer",
          body: "Write a short profile:\n- Who she is and her situation\n- The problem she has right now\n- What she has already tried\n- What a good result looks like for her\n- Where she spends time online\n\nThis is not about age and job title alone. It is about her situation and what she wants to change.",
        },
        {
          heading: "Not too wide, not too narrow",
          body: "Too wide and you compete with everyone. Too narrow and very few people exist or search for it. A useful test: can you find people talking about this problem in more than one place, and can you describe the buyer in one sentence?",
        },
      ],
      example: {
        title: "Narrowing step by step",
        body: "Wellness journal → wellness journal for women → gratitude and mood journal for women going back to work after maternity leave. The final version gives a clear buyer, clear prompts to write, and a clear place to find her: return-to-work groups and parenting communities.",
      },
      pansyTip: "When you write for one person, many people like her feel seen. When you write for everyone, nobody does.",
      mistakes: [
        "Picking \"women\" or \"everyone\" as the target customer",
        "Choosing a niche you have no access to or interest in",
        "Making the niche so small that nobody is searching for it",
      ],
      checks: [
        {
          q: "Which is the best example of a niche?",
          options: ["Health", "Journals", "Mood journal for women returning to work after maternity leave", "Products for women"],
          correct: 2,
          explanation: "A niche combines a topic with a specific group and situation.",
        },
        {
          q: "What should a customer profile focus on most?",
          options: ["Only her age", "Her situation, problem, what she tried and the result she wants", "Her favourite colour", "How much money she has"],
          correct: 1,
          explanation: "Her situation and desired result shape what your product must do.",
        },
      ],
      assignment: {
        title: "One customer, one sentence",
        prompt: "Write your niche in one sentence and a five-line profile of your target customer using the headings in this lesson.",
      },
    },
    {
      slug: "validating-demand",
      title: "Validating product demand",
      minutes: 10,
      objectives: [
        "Test an idea before spending weeks creating it",
        "Use free validation methods",
        "Read the results honestly",
      ],
      sections: [
        {
          heading: "Why validate",
          body: "Validation means collecting evidence that people want this solution before you build all of it. It protects your time. Evidence is never a guarantee of sales, but it lowers the chance of making something nobody needs.",
        },
        {
          heading: "Free ways to validate",
          body: "- Check that similar products exist and have reviews. Some competition is a good sign: it shows people pay for this.\n- Read those reviews for what buyers wish was different.\n- Post a short survey in a group where your customer spends time (follow the group's rules).\n- Offer a free one-page sample, such as a checklist, and see how many people ask for it.\n- Talk to five people who have the problem and ask what they have tried.\n- Open a pre-order or waitlist, if your store allows it, and see if anyone signs up.",
        },
        {
          heading: "Reading the evidence",
          body: "Strong signs: people describe the problem without being prompted, they ask when the product is ready, or they join a waitlist. Weak signs: friends saying \"nice idea\" to be kind. If the evidence is weak, change the angle or the customer and test again. That is progress, not failure.",
        },
      ],
      example: {
        title: "A checklist as a test",
        body: "Tasha planned a 40-page baby sleep guide. First she shared a free one-page \"bedtime routine checklist\" in two parenting groups where promotion was allowed on Fridays. Over a week, 63 people asked for it and many replied with questions about naps. That told her to give naps their own chapter.",
      },
      pansyTip: "Ask \"What have you already tried?\" instead of \"Would you buy this?\" People are kind about ideas but honest about their struggles.",
      mistakes: [
        "Treating compliments from friends as proof of demand",
        "Avoiding any niche that has competitors",
        "Spamming groups with links instead of following their rules",
      ],
      checks: [
        {
          q: "What does it usually mean if similar products already sell and have reviews?",
          options: ["The idea is dead", "People are willing to pay for solutions to this problem", "You must copy them", "Prices will be zero"],
          correct: 1,
          explanation: "Existing sales show demand. Your job is to stand out, not to avoid every competitor.",
        },
        {
          q: "Which question gives the most honest validation?",
          options: ["Would you buy my product?", "Do you like my idea?", "What have you already tried to fix this?", "Is my logo nice?"],
          correct: 2,
          explanation: "Asking about past behaviour reveals real struggles and spending.",
        },
      ],
      assignment: {
        title: "Run one validation test",
        prompt: "Choose one free method from this lesson, run it this week and write down what happened, what surprised you and what you will change.",
      },
    },
    {
      slug: "creating-the-product",
      title: "Creating an ebook, PDF or workbook",
      minutes: 11,
      objectives: [
        "Pick the right format for the problem",
        "Outline before writing",
        "Write content that leads to action",
      ],
      sections: [
        {
          heading: "Match the format to the job",
          body: "- A checklist suits a task with steps that are easy to forget\n- A guide suits a process that needs explanation\n- A workbook suits change that needs reflection and practice\n- A planner or tracker suits a habit done over weeks\n- A toolkit bundles two or three of these for a bigger result",
        },
        {
          heading: "Outline first",
          body: "Start with the result your customer wants and work backwards. List the steps to get there, then group them into sections. Under each section note the worksheet, example or checklist that helps her act. A good outline makes writing much faster and stops the product from wandering.",
        },
        {
          heading: "Writing that helps",
          body: "Use short paragraphs and plain words. Start each section by saying what she will be able to do by the end. Give one worked example for every important step. End each section with an action: fill in this table, tick these items, try this today.\n\nIf you use AI writing tools, treat the output as a rough draft. Check every fact, rewrite it in your own voice, and add your real experience. Never present copied material as your own.",
        },
        {
          heading: "Check quality",
          body: "Read it out loud, ask one person from your target group to try it, and fix anything confusing. Check facts, links and any numbers. Make sure every image and font you use is licensed for commercial use.",
        },
      ],
      example: {
        title: "Outline for a debt payoff workbook",
        body: "Result: a written plan to pay off debts. Sections: 1. List every debt (worksheet table). 2. Choose a payoff method (comparison page). 3. Find extra money (spending audit worksheet). 4. Build the monthly plan (planner page). 5. Track progress (12-month tracker). 6. Stay motivated (milestone checklist). Each section ends with one task.",
      },
      pansyTip: "Done and helpful beats perfect and unfinished. Version one can be small, and you can improve it once real buyers tell you what they need.",
      mistakes: [
        "Writing before outlining",
        "Long walls of text with no actions or examples",
        "Publishing AI text without checking facts and adding real experience",
      ],
      checks: [
        {
          q: "Which format best suits building a habit over several weeks?",
          options: ["A one-page checklist", "A planner or tracker", "A novel", "A single blog post"],
          correct: 1,
          explanation: "Planners and trackers support repeated actions over time.",
        },
        {
          q: "How should AI writing tools be used for your product?",
          options: ["Paste the output as final", "As a rough draft you check, rewrite and add your experience to", "Never check facts", "Use them to copy other books"],
          correct: 1,
          explanation: "You are responsible for accuracy and originality.",
        },
      ],
      assignment: {
        title: "Your product outline",
        prompt: "Write the result your customer wants, then a section-by-section outline. Note one example and one action for each section.",
      },
    },
    {
      slug: "design",
      title: "Designing a professional cover and interior",
      minutes: 9,
      objectives: [
        "Create a cover that is clear at small sizes",
        "Lay out pages that are easy to read and print",
        "Use fonts and images with the right licences",
      ],
      sections: [
        {
          heading: "The cover's job",
          body: "Your cover is seen as a small thumbnail first. It needs a readable title, a short line saying who it is for or what result it gives, and a simple image or shape. Test it by shrinking it to the size of a stamp: can you still read the title?",
        },
        {
          heading: "Interior basics",
          body: "- Use one font for headings and one for body text\n- Keep body text at a comfortable reading size and leave margins\n- Use the same colours and heading styles throughout\n- Give worksheets enough space to write if people will print them\n- Add page numbers and a contents page for longer guides",
        },
        {
          heading: "Licences and accessibility",
          body: "Only use fonts, photos and graphics whose licence allows commercial use. Keep a note of where each came from. Choose strong contrast between text and background, and avoid putting text over busy photos. For printable products, choose a common paper size for your buyers, such as US Letter or A4, or offer both.",
        },
      ],
      example: {
        title: "Two cover tests",
        body: "Lena's first cover had a beautiful watercolour and a thin script title. At thumbnail size the title vanished. Her second version used a bold serif title on a plain cream band over the same watercolour. It looked calmer and could be read on a phone screen.",
      },
      pansyTip: "Pick a small palette of two or three colours and reuse it everywhere. Consistency looks professional, even with simple tools.",
      mistakes: [
        "Using many fonts and colours on one page",
        "Using images found online without a commercial licence",
        "Light grey text that is hard to read or print",
      ],
      checks: [
        {
          q: "What is the best quick test for a cover?",
          options: ["Print it on a poster", "Shrink it to thumbnail size and check the title is readable", "Add more fonts", "Make the title smaller"],
          correct: 1,
          explanation: "Buyers first see your cover small, on a phone or in a list.",
        },
        {
          q: "Which images can you use in a product you sell?",
          options: ["Anything from a search engine", "Only images licensed for commercial use, or your own", "Images from other sellers' products", "Any image with no watermark"],
          correct: 1,
          explanation: "A missing watermark does not mean you have permission.",
        },
      ],
      assignment: {
        title: "Design a first cover",
        prompt: "Create two cover versions in a free design tool. Shrink both to thumbnail size, choose the clearer one and note your fonts and colours.",
      },
    },
    {
      slug: "pricing",
      title: "Pricing and calculating expenses",
      minutes: 9,
      objectives: [
        "Work out what you keep from each sale",
        "Choose a sensible test price",
        "Know when to raise or adjust a price",
      ],
      sections: [
        {
          heading: "What you really keep",
          body: "From each sale, subtract the store's fee, the payment processing fee and any advertising cost per sale. Also count monthly costs, such as a store plan or design tool, spread across your expected sales. Put money aside for tax according to your local rules. The Digital Product Revenue Calculator in the tools section does this for you.",
        },
        {
          heading: "Choosing a test price",
          body: "Look at what similar products charge, then think about the value of the result. A short checklist usually sits at a lower price than a full workbook or a toolkit. Start with a test price, sell for a while, and listen to buyers. You can adjust later.",
        },
        {
          heading: "Value, not hours",
          body: "Buyers do not pay for how long it took you. They pay for the result and time saved. A two-page tool that saves a small business owner an hour every week is worth more to her than a long, general ebook.",
        },
        {
          heading: "Bundles and versions",
          body: "Offering a basic version and a fuller bundle lets buyers choose. A bundle should add clear extra value, such as trackers or templates, not just more pages.",
        },
      ],
      example: {
        title: "Working out the numbers",
        body: "Rosa sells a workbook at $17. Her store and payment fees together take about 10% in this example, so she keeps roughly $15.30 before ads and tax. Her store plan costs $10 a month, so the first sale each month only covers that cost. These are example figures: always check your own store's current fees.",
      },
      pansyTip: "Price for the woman you're helping, not for your nerves. If the product truly saves her time, it's fair to charge for it.",
      mistakes: [
        "Forgetting fees and monthly costs",
        "Pricing very low because you feel you're not an expert",
        "Changing the price every day before you have enough sales to learn from",
      ],
      checks: [
        {
          q: "Which costs should you subtract to see what you keep from a sale?",
          options: ["Only tax", "Store fees, payment fees, ad costs and a share of monthly costs", "Nothing, the price is profit", "Only the cost of your computer"],
          correct: 1,
          explanation: "Every fee and running cost reduces what you keep.",
        },
        {
          q: "What mainly gives a digital product its value to a buyer?",
          options: ["The hours you spent", "The number of pages", "The result it helps her reach and the time it saves", "The file size"],
          correct: 2,
          explanation: "Buyers value outcomes and time saved.",
        },
      ],
      assignment: {
        title: "Your price sheet",
        prompt: "Find three similar products and their prices. Choose a test price, then use the revenue calculator to see what you keep per sale and how many sales cover your monthly costs.",
      },
    },
    {
      slug: "store-setup",
      title: "Setting up a digital product store",
      minutes: 9,
      objectives: [
        "Compare common ways to sell digital downloads",
        "Prepare everything a store listing needs",
        "Set clear policies for customers",
      ],
      sections: [
        {
          heading: "Where to sell",
          body: "- Simple digital stores such as Payhip or Gumroad: quick to set up, files delivered for you\n- Marketplaces such as Etsy: built-in shoppers, but more competition and listing fees\n- Your own website store, such as Shopify with a digital delivery app: more control, more setup\n\nCompare each platform's current fees, payout methods available in your country and any monthly plan before you choose. Rules and fees change, so check them on the platform's own pages.",
        },
        {
          heading: "What a listing needs",
          body: "- A clear title with the problem or result\n- A cover image and two or three preview images of inside pages\n- A description: who it is for, what is inside, what she will be able to do\n- The file format, number of pages and paper size\n- Your refund policy and how to contact you",
        },
        {
          heading: "Policies and trust",
          body: "Write a short refund policy, a contact email and simple terms of use, such as \"for personal use only\" if you do not allow resale. Test your own checkout with a free or discount code so you see exactly what the buyer receives.",
        },
      ],
      example: {
        title: "A test purchase",
        body: "When Adaeze tested her store, she found the download email went to spam and the PDF was named \"final_v7.pdf\". She renamed the file, added a thank-you page with download instructions, and asked buyers to check their spam folder.",
      },
      pansyTip: "Buy your own product once before you tell anyone about it. You'll catch the little things that make buyers trust you.",
      mistakes: [
        "Choosing a platform without checking payouts in your country",
        "Listings with no preview images",
        "No refund policy or contact details",
      ],
      checks: [
        {
          q: "What should you always do before launching a store?",
          options: ["Make a test purchase to see what buyers receive", "Hide your contact email", "Skip preview images", "Use a file named final_v7.pdf"],
          correct: 0,
          explanation: "A test purchase shows you the real buyer experience.",
        },
        {
          q: "Why check payout options before choosing a platform?",
          options: ["They are all the same", "Some platforms cannot pay out to every country or method", "Payouts are optional", "It doesn't matter"],
          correct: 1,
          explanation: "You need a working way to receive your money where you live.",
        },
      ],
      assignment: {
        title: "Store comparison",
        prompt: "Compare two platforms using their own websites: fees, payouts to your country, monthly cost and file delivery. Pick one and draft your listing title and description.",
      },
    },
    {
      slug: "sales-page-marketing",
      title: "Creating sales pages and marketing content",
      minutes: 10,
      objectives: [
        "Write a product page that speaks to the problem",
        "Plan helpful marketing content",
        "Market honestly and within platform rules",
      ],
      sections: [
        {
          heading: "A simple product page structure",
          body: "1. Name the problem in her words\n2. Show the result she wants\n3. Explain what is inside and how it helps\n4. Show preview pages\n5. Say who it is and isn't for\n6. Price, refund policy and a clear button\n\nUse the phrases you collected during research. Be specific and truthful: never promise results you cannot know, such as \"guaranteed to save $1,000\".",
        },
        {
          heading: "Content that brings buyers",
          body: "Helpful free content earns trust. Share one useful tip from your product, a before-and-after example, a short video showing the inside pages, or answers to common questions. Each post should help even someone who never buys.",
        },
        {
          heading: "Channels to try",
          body: "- Pinterest: works well for printables, planners and guides\n- Instagram and TikTok: short videos showing the product in use\n- Facebook groups: only where promotion is allowed\n- An email list: a free checklist in exchange for an email address, with your permission notice\n\nStart with one or two channels and post consistently rather than everywhere at once.",
        },
      ],
      example: {
        title: "One product, five posts",
        body: "For her decluttering starter plan, Joy made: a 15-minute kitchen reset video, a carousel of \"5 things to throw away today\", a photo of the printed checklist on her fridge, a post answering \"where do I start?\", and a launch post with the price and link.",
      },
      pansyTip: "Teach, don't shout. When your free posts genuinely help, selling feels like a natural next step instead of pressure.",
      mistakes: [
        "Making income or results promises you can't prove",
        "Posting only \"buy now\" messages",
        "Adding people to an email list without their permission",
      ],
      checks: [
        {
          q: "What should a product page start with?",
          options: ["Your life story", "The customer's problem in her own words", "The price only", "A long list of features"],
          correct: 1,
          explanation: "Naming her problem tells her straight away that the product is for her.",
        },
        {
          q: "Which claim should you avoid on a sales page?",
          options: ["\"12 pages with 5 worksheets\"", "\"Guaranteed to double your income\"", "\"Made for busy parents\"", "\"Instant download\""],
          correct: 1,
          explanation: "Guarantees about results you cannot control are misleading.",
        },
      ],
      assignment: {
        title: "Draft your page and posts",
        prompt: "Write your product page using the six-part structure and plan five helpful posts for one channel.",
      },
    },
    {
      slug: "launching",
      title: "Launching your first product",
      minutes: 8,
      objectives: [
        "Plan a simple two-week launch",
        "Tell your first audience about your product",
        "Keep the launch calm and manageable",
      ],
      sections: [
        {
          heading: "A two-week plan",
          body: "Week one, before launch: share helpful posts about the problem, tell people something is coming, and invite them to a waitlist or to follow you.\nLaunch day: publish the listing, post the announcement and send one email if you have a list.\nWeek two: share previews, answer questions and post a reminder before any launch price ends.",
        },
        {
          heading: "Your first buyers",
          body: "Your first sales often come from people who already know you: friends of friends, groups you belong to, past colleagues. That is normal. Ask them for honest feedback and, if they are happy, a short review. Do not pressure anyone or ask for fake reviews.",
        },
        {
          heading: "Set expectations",
          body: "A first launch is a learning event. Some sell many copies, many sell a few. Track what you did and what happened so the next launch is better. Use the Business Launch Planner to keep your tasks and dates in one place.",
        },
      ],
      example: {
        title: "A small but useful launch",
        body: "Keisha's first workbook sold 9 copies in two weeks. Two buyers said the worksheets were too small to write in. She fixed the layout, added a printable version and used both buyers' comments (with permission) on her page.",
      },
      pansyTip: "Celebrate your first sale, whatever the number. You built something real and put it into the world.",
      mistakes: [
        "Launching with no one told in advance",
        "Asking for fake or paid reviews",
        "Treating a slow first launch as proof you should quit",
      ],
      checks: [
        {
          q: "Who are often a product's first buyers?",
          options: ["Random strangers only", "People who already know or follow you", "Nobody, ever", "Only people from ads"],
          correct: 1,
          explanation: "Existing connections and followers are usually the first to buy.",
        },
        {
          q: "How should you get reviews?",
          options: ["Buy them", "Write them yourself", "Ask real buyers for honest feedback, without pressure", "Copy reviews from other products"],
          correct: 2,
          explanation: "Fake reviews mislead buyers and break platform rules.",
        },
      ],
      assignment: {
        title: "Your launch calendar",
        prompt: "Write a two-week launch plan with dates: what you will post or send each day. Add it to the Business Launch Planner.",
      },
    },
    {
      slug: "feedback-and-improving",
      title: "Reviewing feedback and improving your product",
      minutes: 8,
      objectives: [
        "Collect useful feedback from buyers",
        "Track the numbers that matter",
        "Decide what to improve or create next",
      ],
      sections: [
        {
          heading: "Ask the right questions",
          body: "A few days after purchase, ask: What made you buy? What was most useful? What was missing or confusing? A short form with three questions gets more answers than a long survey.",
        },
        {
          heading: "Numbers worth tracking",
          body: "- Visitors to your product page\n- How many visitors bought (sales divided by visitors)\n- Refund requests and their reasons\n- Which posts or channels sent the most visitors\n\nIf many people visit but few buy, improve the page or price. If few people visit, work on marketing.",
        },
        {
          heading: "What next",
          body: "Update the product with what you learn and tell past buyers about the update. When one product works, the next can grow from it: a companion tracker, a bundle, or a guide for the next problem your buyers face.",
        },
      ],
      example: {
        title: "Listening to buyers",
        body: "After 30 sales of her meal-planning kit, Maya saw three buyers ask for vegetarian recipes. She added a vegetarian page as a free update and later made a separate vegetarian batch-cooking guide, which buyers of the first kit were glad to hear about.",
      },
      pansyTip: "Every question a buyer asks is a clue to your next product. Keep a list.",
      mistakes: [
        "Never asking buyers what they think",
        "Changing everything after one negative comment",
        "Starting a brand-new niche instead of serving buyers you already have",
      ],
      checks: [
        {
          q: "Many people visit your page but very few buy. What should you look at first?",
          options: ["Your page and price", "Your bank account", "Nothing, it's fine", "Start a new niche"],
          correct: 0,
          explanation: "Traffic is arriving; the page or offer is not convincing them yet.",
        },
        {
          q: "What is a natural next product?",
          options: ["Something unrelated", "A companion or next-step product for the same buyers", "A copy of a competitor's product", "Nothing ever"],
          correct: 1,
          explanation: "Serving the same buyers with their next need builds on trust you've earned.",
        },
      ],
      assignment: {
        title: "Your feedback form",
        prompt: "Write a three-question feedback form for buyers and list the three numbers you will track each week.",
      },
    },
  ],
};
