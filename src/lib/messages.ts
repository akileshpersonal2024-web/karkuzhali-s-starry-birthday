import { FROM_NAME, HER_NAME } from "./birthday";

export type Wish = { kind: "sweet" | "funny"; text: string };

export const WISHES: Wish[] = [
  { kind: "sweet", text: `Happy birthday, ${HER_NAME}. The stars looked at you once and have been trying to copy your sparkle ever since.` },
  { kind: "funny", text: "Congratulations on being born! You did such a good job at it." },
  { kind: "sweet", text: "You make ordinary days feel like a holiday. Today I get to return the favour." },
  { kind: "funny", text: "You are officially one year older. Don't worry, your snack-stealing skills are still in mint condition." },
  { kind: "sweet", text: "If I had a flower for every time you made me smile, I'd need a much bigger garden." },
  { kind: "funny", text: "Age is just a number. In your case, a number that is absolutely getting cake." },
  { kind: "sweet", text: "My favourite colour is whichever one you're wearing today. (It's usually blue or red. I've noticed.)" },
  { kind: "funny", text: "I was going to get you the best gift in the world, but then I remembered you already have me." },
  { kind: "sweet", text: "Thank you for being my safe place, my favourite notification and my best person." },
  { kind: "funny", text: "Today the calories don't count. I checked. It's the law." },
];

export type FoodNote = {
  id: "pizza" | "donut" | "icecream" | "boba" | "burger" | "cupcake";
  name: string;
  front: string;
  message: string;
};

export const FOOD_NOTES: FoodNote[] = [
  { id: "pizza", name: "Pizza", front: "Tap me, I'm cheesy", message: "You've got a pizza my heart. I'd even give you the last slice. Probably. Okay, half." },
  { id: "donut", name: "Donut", front: "Psst, over here", message: "I donut know what I'd do without you. Mostly I'd have more fries, but it wouldn't be worth it." },
  { id: "icecream", name: "Ice cream", front: "Don't let me melt", message: "You're the coolest, the sweetest, and the only person I'd share a single spoon with." },
  { id: "boba", name: "Bubble tea", front: "Shake, then tap", message: "You're my cup of tea. All of it. Even the pearls stuck at the bottom." },
  { id: "burger", name: "Burger", front: "Bite-sized secret", message: "Nothing comes between us. Except maybe cheese, lettuce and a really good patty." },
  { id: "cupcake", name: "Cupcake", front: "Sweetest one inside", message: "Life is short, so today we eat dessert first. Birthday girl's orders." },
];

export type Coupon = { title: string; detail: string };

export const GIFT_COUPONS: Coupon[] = [
  { title: "One all-you-can-eat food date", detail: "You pick the place. I pick up the bill. No sharing rules apply." },
  { title: "One \"You were right\" card", detail: "Valid for any argument. Use it wisely. (You were probably right anyway.)" },
  { title: "Unlimited hugs", detail: "No expiry date, no terms, no conditions. Redeem on sight." },
];

export const FINAL_LETTER = {
  greeting: `My dearest ${HER_NAME},`,
  paragraphs: [
    "Another year of you. Honestly, the world got pretty lucky on the 20th of December.",
    "You are my favourite hello, my hardest goodbye, and the only person who can steal my food and still look adorable doing it.",
    "I hope this year brings you flowers on random days, skies full of stars, plates full of your favourite things, and so many reasons to laugh that your cheeks hurt.",
    "Thank you for being you. I'm so happy I get to be yours.",
  ],
  closing: "Happy birthday, my love.",
  signature: FROM_NAME,
};
