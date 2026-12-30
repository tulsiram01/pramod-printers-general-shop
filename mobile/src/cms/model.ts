export const stages = [
  "New",
  "Reviewing",
  "Confirmed",
  "Completed",
  "Declined",
] as const;
export type Customer = {
  id: string;
  kind: "order" | "booking" | "message";
  name: string;
  reply: string;
  details: string;
  service: string;
  option: string;
  quantity: number;
  date: string;
  slot: string;
  created: number;
  status: (typeof stages)[number];
};
export type Block = {
  type: "paragraph" | "heading" | "image";
  text: string;
  src?: string;
};
export type Story = {
  id: string;
  kind: "blog" | "design";
  title: string;
  category: string;
  blocks: Block[];
  published: boolean;
  updated: number;
};
export const uid = () => crypto.randomUUID();
export const dateLabel = (time: number) =>
  new Date(time).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
export function checkImage(file: File) {
  if (
    !["image/png", "image/webp", "image/jpeg"].includes(file.type) ||
    file.size > 5242880 ||
    file.size === 0
  )
    throw Error("Choose a JPG, PNG or WebP up to 5 MB.");
}
