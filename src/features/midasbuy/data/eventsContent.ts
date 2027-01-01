// Shared content for the EVENTS section (latest news, video tutorials, guides, FAQs)

const generateNewsDate = (daysFromNow: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split("T")[0];
};

const PROMO_LINK =
  "https://www.midasbuy.com.pk/pagedoo-s/one?s=1VeMe1443Oa&adtag=banner.promotions#/";

export interface NewsItem {
  id: string;
  title: string;
  image: string;
  date: string;
  endDate?: string;
  publisher: string;
  link?: string;
}

export const eventsNewsItems: NewsItem[] = [
  {
    id: "news-001",
    title: "Get extra 100% NIKKE bonus on first top-up!",
    image: "/__l5e/assets-v1/08b3ea08-d95b-4ad9-8f38-15842f44f634/dfb25af0-bb1f-4633-96bd-82035761c5b8.png",
    date: generateNewsDate(-5),
    endDate: generateNewsDate(25),
    publisher: "Midasbuy",
    link: PROMO_LINK,
  },
  {
    id: "news-002",
    title: "Register to get free skin",
    image: "/__l5e/assets-v1/7fac660d-b39d-4f4c-87da-38fa049fb126/ccdccbbc-23f6-4c12-8ce8-2e6c870ef1ac.png",
    date: generateNewsDate(-7),
    endDate: generateNewsDate(23),
    publisher: "Arena Breakout",
    link: PROMO_LINK,
  },
  {
    id: "news-004",
    title: "Mad Dog Games Lucky Treasure Hunt",
    image: "/__l5e/assets-v1/c4601f1d-6b36-4917-a1cf-c3d0ced8c5a4/70aa4e1a-aaa1-4c17-86df-b193db69edda.png",
    date: generateNewsDate(-14),
    endDate: generateNewsDate(16),
    publisher: "Arena Breakout",
    link: PROMO_LINK,
  },
  {
    id: "news-005",
    title: "Honor of Kings Points Lottery",
    image: "/__l5e/assets-v1/e3bd0472-7b69-4d3e-b471-965515e562c3/58cd039f-6539-4372-b355-7e539896a7b2.png",
    date: generateNewsDate(-16),
    endDate: generateNewsDate(14),
    publisher: "Honor of Kings",
    link: PROMO_LINK,
  },
  {
    id: "news-006",
    title: "Apex Coin Bonanza: First Buy, 2x Value!",
    image: "/__l5e/assets-v1/e06cf09d-6c6e-4e66-a706-dcdb433c2337/efcede1b-7e48-4ba0-81b9-875826d9b87a.png",
    date: generateNewsDate(-19),
    endDate: generateNewsDate(11),
    publisher: "Age of Empires",
    link: PROMO_LINK,
  },
  {
    id: "news-007",
    title: "PUBG MOBILE VIP Benefits",
    image: "/__l5e/assets-v1/0eec060c-5b3f-4ed2-ac24-0f21c36e7498/93d886d7-d872-4c31-850e-9938cfb8da17.png",
    date: generateNewsDate(-24),
    endDate: generateNewsDate(6),
    publisher: "PUBG MOBILE",
    link: PROMO_LINK,
  },
  {
    id: "news-008",
    title: "Purchase Bonus",
    image: "/__l5e/assets-v1/d5fe8f4d-785a-486b-81a5-32597f50b8c8/949a4bdb-d126-4908-bf41-15b6af918ea8.png",
    date: generateNewsDate(-29),
    endDate: generateNewsDate(1),
    publisher: "PUBG MOBILE",
    link: PROMO_LINK,
  },
  {
    id: "news-009",
    title: "EXTRA BONUS ONLY ON MIDASBUY ENJOY UP TO 45% BONUS NOW",
    image: "/__l5e/assets-v1/1bd682d6-9ad7-42cc-a7c1-1f98b6037ae0/2a70916a-be50-4ce2-a7ef-882b961fe54d.png",
    date: generateNewsDate(-34),
    publisher: "Delta Force",
    link: PROMO_LINK,
  },
  {
    id: "news-010",
    title: "Age of Empires Daily Packs",
    image: "/__l5e/assets-v1/5b7bfd83-8c11-43b8-aef7-a91019b587b0/cbd92d2e-e670-4c2c-b5dd-4edd925ea8c4.png",
    date: generateNewsDate(-39),
    publisher: "Age of Empires",
    link: PROMO_LINK,
  },
];

export interface EventVideo {
  id: string;
  title: string;
  thumbnail: string;
  views: string;
  duration: string;
  date: string;
  youtubeUrl: string;
}

// All tutorial videos. Every entry points to a real, working YouTube video.
export const eventsVideos: EventVideo[] = [
  { id: "video-003", title: "PUBG MOBILE Arctic Wolf!", thumbnail: "/__l5e/assets-v1/08f428b9-4c67-4dd1-b9fd-ed6eb34df363/arctic-wolf.webp", views: "80.9K", duration: "00:00:13", date: "Jul 6", youtubeUrl: "https://youtu.be/Cz1psrJoQT4" },
  { id: "video-006", title: "Midasbuy x PUBG MOBILE April Giveaway Live — Preview", thumbnail: "/__l5e/assets-v1/57429515-e968-46d0-ac19-cee3b2f9a3de/april-giveaway.png", views: "44.9K", duration: "00:01:36", date: "Jul 6", youtubeUrl: "https://youtu.be/OAHuY8yQTJ0" },
  { id: "video-007", title: "Top up at Midasbuy accumulatively, get extra rewards!", thumbnail: "/__l5e/assets-v1/171d546e-c70c-4a1e-92f9-d7ff28b82785/topup-accumulatively.webp", views: "40.2K", duration: "00:01:04", date: "Jul 6", youtubeUrl: "https://youtu.be/1Dd4sOCBTWM" },
  { id: "video-002", title: "Midasbuy x PUBG MOBILE September Giveaway Live — Preview", thumbnail: "/__l5e/assets-v1/e7bb330b-d675-46fc-9576-ddcbde0be9fb/september-giveaway.png", views: "34K", duration: "00:00:58", date: "Jan 6", youtubeUrl: "https://youtu.be/OAHuY8yQTJ0" },
  { id: "video-004", title: "Blood Raven & Arcane Jester X-Suit", thumbnail: "/__l5e/assets-v1/360191db-9907-46b7-97cb-030e4129009e/arcane-jester.jpeg", views: "11K", duration: "00:00:41", date: "Jul 6", youtubeUrl: "https://youtu.be/lcmzECMldQY" },
  { id: "video-001", title: "Midasbuy Christmas Special Live — Preview", thumbnail: "/__l5e/assets-v1/18a80db5-03ab-4008-9741-6c82ef6da873/christmas-2025.png", views: "1.9k", duration: "00:01:10", date: "Jan 6", youtubeUrl: "https://youtu.be/R48fEIuFV8I" },
  { id: "video-005", title: "Midasbuy X Age of Empires Mobile Thanksgiving Special Live", thumbnail: "/__l5e/assets-v1/99741d93-cae2-4115-9f6d-45e2a57e4c1d/thanksgiving.png", views: "644", duration: "00:01:22", date: "Jan 6", youtubeUrl: "https://youtu.be/nbTWBfZTvJY" },
  { id: "video-008", title: "Midasbuy Christmas-Special Live - Preview Now!", thumbnail: "/__l5e/assets-v1/ab466d50-e2a2-40c4-9309-47dbeca43d10/christmas-special.webp", views: "5.6k", duration: "00:01:17", date: "Jul 6", youtubeUrl: "https://youtu.be/1Dd4sOCBTWM" },
  { id: "video-009", title: "Get the UC with 5%-15% off on Midasbuy", thumbnail: "/__l5e/assets-v1/61c69ae3-3080-47c9-936f-f3b047b5a954/shelby-collab.webp", views: "4.1k", duration: "00:01:25", date: "Jul 6", youtubeUrl: "https://youtu.be/dls5BydCmNc" },
  { id: "video-012", title: "Only buy PUBG MOBILE UC from official store Midasbuy!", thumbnail: "/__l5e/assets-v1/ab7e2572-2e7f-43c7-8e3f-675b7129308a/pubg-official-store.webp", views: "2.6k", duration: "00:00:33", date: "Jul 6", youtubeUrl: "https://youtu.be/BhI05cdC53c" },
  // --- shown after "More" ---
  { id: "video-014", title: "Midasbuy x PUBG MOBILE Mummy Crate Special Live", thumbnail: "/__l5e/assets-v1/7f917910-634b-4c1f-8946-b7226642d4f9/mummy-crate.jpeg", views: "1.9k", duration: "00:01:32", date: "Jul 6", youtubeUrl: "https://youtu.be/R48fEIuFV8I" },
  { id: "video-015", title: "Midasbuy X PUBG MOBILE 7th Anniversary Special Live", thumbnail: "/__l5e/assets-v1/8304b044-c52c-44bb-b8df-843f3e75d0c5/7th-anniversary.jpeg", views: "1.9k", duration: "00:01:30", date: "Jul 6", youtubeUrl: "https://youtu.be/OAHuY8yQTJ0" },
  { id: "video-016", title: "Midasbuy March Special Live - Preview Now!", thumbnail: "/__l5e/assets-v1/8098a667-c43f-48ee-8693-69b12cb3c14f/march-special.webp", views: "1.3k", duration: "00:01:07", date: "Jul 6", youtubeUrl: "https://youtu.be/Cz1psrJoQT4" },
  { id: "video-017", title: "Midasbuy 710 Live Stream", thumbnail: "/__l5e/assets-v1/f9278e18-219a-4065-99a4-80ae4a4992f8/mummy-crate-alt.png", views: "693", duration: "00:01:32", date: "Jul 7", youtubeUrl: "https://youtu.be/lcmzECMldQY" },
  { id: "video-018", title: "Midasbuy VIP Program", thumbnail: "/__l5e/assets-v1/af8fe9a8-aa50-4d67-bb84-e13697f5c49b/vip-program.webp", views: "477", duration: "00:01:36", date: "Jul 6", youtubeUrl: "https://youtu.be/nbTWBfZTvJY" },
  { id: "video-019", title: "Midasbuy New Year Live - Preview/Subscribe Now!", thumbnail: "/__l5e/assets-v1/644a5c33-7ba1-465c-8075-d05edcb8a142/new-year-live.webp", views: "373", duration: "00:01:14", date: "Jul 6", youtubeUrl: "https://youtu.be/1Dd4sOCBTWM" },
  { id: "video-011", title: "Midasbuy x PUBG MOBILE May Giveaway Live — Preview Now!", thumbnail: "/__l5e/assets-v1/ea5e1e4e-7b2b-434d-9d6b-c7081d430724/may-giveaway.jpeg", views: "2.7k", duration: "00:01:07", date: "Jul 6", youtubeUrl: "https://youtu.be/OAHuY8yQTJ0" },
  { id: "video-013", title: "Top-up tutorial: recharge in under a minute", thumbnail: "/__l5e/assets-v1/46a3a5fd-ba23-45ec-b747-6c273ffa5503/wuthering-waves-online.png", views: "2.4k", duration: "00:02:39", date: "Jul 25", youtubeUrl: "https://youtu.be/71MrpFTCppw" },
  { id: "video-010", title: "Recharge Tutorial! GET LIMITED 10% OFF ONLY ON MIDASBUY", thumbnail: "/__l5e/assets-v1/100519a5-cf37-45f0-8abc-09c1431036f5/wuthering-waves-tutorial.png", views: "3.7k", duration: "00:00:37", date: "Jul 25", youtubeUrl: "https://youtu.be/q8WrN99rUEM" },
  { id: "video-020", title: "Enjoy extra bonus only at Midasbuy!", thumbnail: "/__l5e/assets-v1/5ec4c861-5696-40e8-b855-31feac48612e/honor-of-kings-bonus.webp", views: "262", duration: "00:01:40", date: "Jul 6", youtubeUrl: "https://youtu.be/dls5BydCmNc" },
];

export interface QAItem {
  question: string;
  answer: string;
}

export const eventsGuides: QAItem[] = [
  {
    question: "Q: Where can I get PUBG MOBILE UC/ items?",
    answer:
      "You can buy PUBG MOBILE UC and in-game items right here on Midasbuy. Pick a UC pack, enter your Player ID, pay with your preferred method and the UC is credited to your account within minutes.",
  },
  {
    question: "Q: How do I make purchases for PUBG MOBILE?",
    answer:
      "Choose PUBG MOBILE, enter your Player ID, select a UC package, pick a payment method (card, JazzCash, Easypaisa or bank transfer) and complete the payment. You will receive an order confirmation by email.",
  },
  {
    question: "Q: Where can I find my player information?",
    answer:
      "Open PUBG MOBILE, tap your profile picture at the top-left corner. Your numeric Player ID is shown under your nickname. Copy that number and paste it on the top-up page.",
  },
  {
    question: "Q: Where do I get my PUBG MOBILE UC after I purchase it?",
    answer:
      "UC is delivered directly to the Player ID used at checkout. Restart the game and check your in-game inventory or wallet; delivery usually takes 2-5 minutes.",
  },
  {
    question: "Q: Where do I collect my PUBG MOBILE Royale Pass Pack after I purchase it?",
    answer:
      "Royale Pass packs appear in the in-game mail or the Royale Pass tab. Open the game, go to the Royale Pass section and claim the pack from your rewards.",
  },
  {
    question: "Q: How to redeem codes for items on Midasbuy?",
    answer:
      "Go to the REDEEM tab, enter your Player ID and the redeem code exactly as received, then submit. Once verified, the reward is sent to your game account.",
  },
  {
    question: "Q: Why can't I get my products after making purchase?",
    answer:
      "Delivery can be delayed by game maintenance or a wrong Player ID. Check your Order Center for the status, and if the order stays pending for more than 30 minutes contact our 24/7 support with your order ID.",
  },
];

export const eventsFaqs: QAItem[] = [
  {
    question:
      "What products are available for purchase on Midasbuy, and how does it compare to the in-game store?",
    answer:
      "Midasbuy offers UC packs, Royale Pass, subscriptions and seasonal bundles. Compared with the in-game store you get more price tiers, frequent discounts and extra bonus UC on selected packs.",
  },
  {
    question: "Is Midasbuy the official top-up store for PUBG Mobile?",
    answer:
      "Yes. Midasbuy is the official top-up platform for PUBG MOBILE, so every purchase is delivered straight to your game account safely.",
  },
  {
    question: "What is the official top-up store for PUBGM?",
    answer:
      "Midasbuy is the official recharge store for PUBG MOBILE. Buying here guarantees genuine UC, secure payments and instant delivery.",
  },
  {
    question:
      "Midasbuy offers many more price tiers than the in-game store; is it safe to make purchases there?",
    answer:
      "Absolutely. All payments are processed through encrypted, PCI-compliant gateways and orders are tied to your Player ID, so your account stays secure.",
  },
  {
    question: "Where can I get a discount on a PUBG Mobile subscription?",
    answer:
      "Discounts and bonus offers are listed in the LATEST NEWS section above and on the UC page. Seasonal events regularly add up to 40% bonus UC and card payment discounts.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Most orders are delivered within 2-5 minutes. During game maintenance or heavy traffic it can take a little longer, and the status is always visible in your Order Center.",
  },
];
