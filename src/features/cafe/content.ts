// Photos ship in public/images so container builds do not depend on hosted assets.
export const images = {
  terrace: "/images/musafir-terrace.jpg",
  coffee: "/images/musafir-coffee.jpg",
  bonfire: "/images/musafir-bonfire.jpg",
  food: "/images/musafir-siddu.jpg",
};
export const experiences = [
  {
    title: "A view worth slowing down for",
    category: "THE GREAT OUTDOORS",
    image: images.terrace,
    description:
      "Find your favourite seat on our mountain terrace. Watch the clouds wander, and let your coffee take its time.",
  },
  {
    title: "Good books. Better coffee.",
    category: "LITTLE MOMENTS",
    image: images.coffee,
    description:
      "A well-loved book, a warm cup, and a window to the Himalayas. Some journeys don’t need a destination.",
  },
  {
    title: "Strangers to stories",
    category: "AFTER THE SUN GOES DOWN",
    image: images.bonfire,
    description:
      "Gather around the bonfire for music, shared stories, and the kind of conversations that stay with you.",
  },
];
export const menuCategories = [
  "All",
  "Coffee",
  "Tea & Beverages",
  "From the Kitchen",
  "Musafir Favourites",
] as const;
export const menuItems = [
  {
    name: "Musafir Cappuccino",
    category: "Coffee",
    price: 180,
    description: "A comforting double shot, velvety milk, and a little mountain magic.",
    tag: "Café favourite",
  },
  {
    name: "Americano",
    category: "Coffee",
    price: 140,
    description: "Rich espresso, hot water. Simple, smooth, and unhurried.",
  },
  {
    name: "Vanilla Latte",
    category: "Coffee",
    price: 210,
    description: "Espresso with steamed milk and a gentle touch of vanilla.",
  },
  {
    name: "Cold Brew",
    category: "Coffee",
    price: 220,
    description: "Slow-steeped coffee over ice, naturally sweet and wonderfully smooth.",
  },
  {
    name: "Musafir Masala Chai",
    category: "Tea & Beverages",
    price: 90,
    description: "Our warming blend of ginger, cardamom, and mountain comfort.",
    tag: "Café favourite",
  },
  {
    name: "Rhododendron Cooler",
    category: "Tea & Beverages",
    price: 160,
    description: "A floral buransh-inspired cooler with lemon and sparkling water.",
  },
  {
    name: "Honey Ginger Lemon Tea",
    category: "Tea & Beverages",
    price: 120,
    description: "Fresh ginger, local honey, and a generous squeeze of lemon.",
  },
  {
    name: "Hot Chocolate",
    category: "Tea & Beverages",
    price: 190,
    description: "Dark chocolate, warm milk, and a little indulgence.",
  },
  {
    name: "Mountain Breakfast",
    category: "From the Kitchen",
    price: 320,
    description: "Toast, eggs, roasted tomatoes, sautéed greens, and a fresh start.",
  },
  {
    name: "Grilled Vegetable Sandwich",
    category: "From the Kitchen",
    price: 240,
    description: "Seasonal vegetables, melted cheese, and our house green chutney.",
  },
  {
    name: "Apple Cinnamon Pancakes",
    category: "From the Kitchen",
    price: 280,
    description: "Fluffy pancakes with warm Himachali apples and cinnamon.",
  },
  {
    name: "Himachali Siddu",
    category: "Musafir Favourites",
    price: 220,
    description: "Traditional steamed wheat buns with walnut filling, ghee, and chutney.",
    tag: "A taste of Himachal",
  },
  {
    name: "Rajma Chawal",
    category: "Musafir Favourites",
    price: 260,
    description: "Slow-cooked kidney beans, fragrant rice, and a spoonful of home.",
  },
  {
    name: "Musafir Thali",
    category: "Musafir Favourites",
    price: 380,
    description: "A seasonal selection of regional vegetables, dal, rice, and fresh roti.",
    tag: "A taste of Himachal",
  },
];
export const articles = [
  {
    slug: "a-slow-weekend-in-naggar",
    title: "A slow weekend in Naggar",
    category: "MOUNTAIN JOURNEYS",
    date: "November 12, 2026",
    read: "5 min read",
    image: images.terrace,
    excerpt:
      "Forest paths, old wooden houses, and no particular place to be. A gentler way to discover the Kullu Valley.",
    sections: [
      {
        title: "Arrive with a little room to wander",
        text: "Naggar rewards the traveller who leaves space in their plans. Above the Kullu Valley, its lanes wind between traditional wooden homes, orchards, and small shops. Start with a walk rather than an itinerary. The mountains will still be there when you put your phone away.",
      },
      {
        title: "A morning among deodars",
        text: "Choose a short, well-marked local walk and ask a local guide about current trail conditions before heading out. Carry water, wear comfortable shoes, and take all of your litter back with you. Weather changes quickly in the hills, so an extra layer is always a good companion.",
      },
      {
        title: "Make time for local flavours",
        text: "A plate of siddu, a cup of chai, and a conversation with someone who calls this valley home can teach you more than a hurried checklist. Support small local kitchens and ask what is in season. The best meal of a trip is often the one you did not plan.",
      },
      {
        title: "Leave gently",
        text: "Respect quiet village lanes, ask before photographing people, and give yourself enough travel time. A slow weekend is not about seeing less. It is about noticing more.",
      },
    ],
  },
  {
    slug: "the-art-of-an-unhurried-cup",
    title: "The art of an unhurried cup",
    category: "CAFÉ CULTURE",
    date: "November 6, 2026",
    read: "4 min read",
    image: images.coffee,
    excerpt: "Why the best thing to pair with your coffee might just be a little time.",
    sections: [
      {
        title: "A small ritual, not another task",
        text: "The first cup of the day is an invitation to pause. Feel the warmth of the ceramic, notice the aroma, and take a sip before opening your messages. Good coffee needs care, but enjoying it needs very little: a comfortable seat and a moment that belongs to you.",
      },
      {
        title: "From bean to mountain table",
        text: "We love coffee that lets its origins speak. Thoughtful roasting and a patient brew bring out sweetness, texture, and character without fuss. Whether you prefer a clean black coffee or a soft cappuccino, there is no wrong way to enjoy your cup.",
      },
      {
        title: "The seat beside the window",
        text: "A mountain café changes the rhythm of a day. Clouds move, shadows stretch, and a book remains open on the table. That is the pleasure we hope to offer at Musafir: not just a drink, but a little breathing room.",
      },
    ],
  },
  {
    slug: "around-the-bonfire",
    title: "What we find around a bonfire",
    category: "PEOPLE & PLACES",
    date: "October 28, 2026",
    read: "3 min read",
    image: images.bonfire,
    excerpt: "A warm fire, a shared song, and the lovely possibility of a new friendship.",
    sections: [
      {
        title: "An evening without introductions",
        text: "Some evenings begin with names and hometowns. Others begin with someone moving a chair to make space. Around a bonfire, conversation finds its own pace. A traveller shares a missed bus, someone else shares a song, and the unfamiliar starts to feel familiar.",
      },
      {
        title: "Stories travel further than we do",
        text: "The stories we bring to the mountains are as varied as the routes that brought us here. We listen without rushing to answer. Sometimes the most memorable part of a trip is not a view, but the person who sat beside you while you looked at it.",
      },
      {
        title: "Warmth with care",
        text: "Bonfire evenings depend on safe weather and local fire guidance. Keep the gathering small, follow the host’s directions, and leave the space as peaceful as you found it. A good evening makes room for both people and the landscape.",
      },
    ],
  },
];
export const stories = [
  {
    name: "Aditi",
    city: "Pune",
    title: "The detour I needed",
    quote:
      "I came for a coffee and stayed for an entire afternoon. Somewhere between the mountains and a conversation with a stranger, I found the pause I didn’t know I needed.",
  },
  {
    name: "Rohan",
    city: "Bengaluru",
    title: "One more day in the mountains",
    quote:
      "A book by the window, siddu on the table, and no meetings on the calendar. I changed my bus ticket. Some places ask you to stay a little longer.",
  },
  {
    name: "Meera & Kabir",
    city: "Delhi",
    title: "A fire and a new friendship",
    quote:
      "We arrived as two tired travellers. We left with a favourite song, three new friends, and the promise to meet again in the mountains.",
  },
];
export const galleryItems = [
  { image: images.terrace, category: "Mountains", title: "The best seat in the valley" },
  { image: images.coffee, category: "Café Life", title: "A little time for yourself" },
  { image: images.food, category: "Food", title: "Made with mountain love" },
  { image: images.bonfire, category: "Experiences", title: "Evenings that become stories" },
];
export function pageHead(title: string, description: string) {
  const fullTitle = `${title} | Musafir Café`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
